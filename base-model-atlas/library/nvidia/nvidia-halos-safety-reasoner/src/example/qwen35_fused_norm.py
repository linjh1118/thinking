"""Use the installed FLA RMSNorm with Qwen3.5's zero-centered affine parameters."""

from types import MethodType

import torch
from fla.modules import layernorm
from fla.modules.layernorm import rms_norm
from transformers.models.qwen3_5.modeling_qwen3_5 import Qwen3_5RMSNorm


def fused_forward(module: Qwen3_5RMSNorm, hidden: torch.Tensor) -> torch.Tensor:
    """Preserve the FP32 affine weight and Qwen's one-plus-weight convention."""
    return rms_norm(hidden, module.weight.float() + 1.0, None, eps=module.eps)


def install_fused_norm(model: torch.nn.Module) -> int:
    """Use fixed forward kernels while preserving parameters and checkpoint keys."""
    count = 0
    for module in model.modules():
        if isinstance(module, Qwen3_5RMSNorm):
            module.forward = MethodType(fused_forward, module)
            count += 1
    if count == 0:
        raise ValueError("Fused Qwen3.5 RMSNorm requested for a model without matching modules")
    # Shared launch settings avoid rank-dependent rounding in duplicate validation cases.
    for kernel, warps, block_size in (
        (layernorm.layer_norm_fwd_kernel, 8, 32),
        (layernorm.layer_norm_fwd_kernel1, 4, None),
    ):
        choices = [
            choice
            for choice in kernel.configs
            if choice.num_warps == warps
            and (block_size is None or choice.kwargs["BT"] == block_size)
        ]
        if len(choices) != 1:
            raise ValueError("Installed FLA lacks the qualified RMSNorm forward configuration")
        kernel.configs = choices
        kernel.cache.clear()
    return count
