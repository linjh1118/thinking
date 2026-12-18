# Official text extraction

Source: https://google.github.io/GNM/

GNM — The blueprint of digital humans
GNM
The blueprint of digital humans
Models
Perception Stack
GitHub
Scroll to explore
Welcome to the GNM Ecosystem
GNM strives to be
the most accurate and complete 3D parametric human model
.
          The ecosystem introduces a state-of-the-art family of parametric statistical human models
          and an associated perception stack.
Serving as the blueprint for digital humans, GNM is pronounced as
/ˈdʒiː.noʊm/
in reference to the human genome.
Human Models
Anatomically grounded 3D parametric statistical model of the human head engineered for
            fine-grained, disentangled control over human face identity, expression, and
            articulation.
Available
GNM Head
Parametric 3D statistical model of the human head with disentangled identity,
                expression, and pose control—including articulated eyes, teeth, and tongue.
Perception Stack
Companion computer vision and machine learning modules designed to reconstruct, localize,
            and predict GNM parameters directly from real-world imagery and video.
Available
GNM Head Prediction
End-to-end inference and temporal fitting suite turning unconstrained images and
                monocular video into expressive 3D GNM meshes and OpenXR blendshapes.
Get Started with GNM
GNM code and model assets are developed in the open on GitHub and released under the
              permissive
Apache 2.0
license — free for both non-commercial research
              and commercial applications.
Explore on GitHub
GNM Head Technical Report
Full Ecosystem
Human Models
Prediction
Copy
Backend
# Clone the repository
$
git clone https://github.com/google/gnm.git
$
cd gnm
# Install the full GNM Ecosystem
$
pip install -e ".[all]"
Tested with
Python 3.13
Apache 2.0 License
Explore our research work on Digital Humans
Publications across 3D human modeling, photorealistic neural avatars, relighting, garments, and spatial perception.
View Publications
Data Provenance and Privacy
Consented and Synthetic Data Only:
All GNM digital human models and
            all the perception stack models use only consented or synthetic data. The pipelines that
            generate landmarks and process data follow the same rule. No non-consented data was used.
Non-Identifying Representation:
GNM Head and GNM Body represent general
            3D geometry and facial expression with parametric values. Predicted parameters are not
            uniquely identifying. They are intended for 3D reconstruction, fitting, and animation,
            not for identifying individuals.
GNM Ecosystem · Generative aNthropometric Model
GitHub
Apache 2.0
