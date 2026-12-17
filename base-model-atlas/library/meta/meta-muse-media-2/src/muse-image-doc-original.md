# muse-image-doc · 官方原文

来源：https://dev.meta.ai/docs/muse-image

Image generation with Muse Image - Meta Model API
Skip to content
Contact Sales
Login
Documentation
Start here
Overview
Quickstart
Authentication
Pricing and rate limits
SDKs and libraries
Capabilities
Tool calling
Search grounding
Computer use
Media generation
Media understanding
File handling
Reasoning
Structured output
Caching and token counting
API-hosted models
All models
Choose a model
Muse Wonder
Muse Spark
Muse Ember
Muse Image
Muse Video
Muse Voice Transcribe
Segment Anything Model
Segment Anything Model
Overview
Segmenting with prompts
Reading segmentation output
Client libraries
Open-weight models
Overview
Muse Spark Open
Muse Spark Open
Overview
Get the model
Prompting guide
Recommended settings
Run inference
Hardware platforms
Post-training
Muse Glimmer
Muse Glimmer
Overview
Get the model
Prompting guide
Quantization
Speculative decoding
Run inference
Hardware platforms
Post-training
Protocols
Choosing an API
Responses API
Chat Completions API
Messages API
Cookbook
All recipes
Meta Model API
Meta Model API
API fundamentals
Agent patterns
Use cases
Building with Muse Code
Muse Image
Muse Voice Transcribe
Segment Anything Model
Muse Ember
Muse Image 2 and Muse Video 2
Open-weight models
Open-weight models
Run locally
Post-training
Muse Code
Overview
Authentication and billing
Cloud providers
Subscriptions
Permissions and safety
Working with the agent
Create 3D assets
Create videos
Workflows
Session messaging
Rewind a conversation
Configuration and context
Extending and automating
Custom agents
Changelog
Agent guides
Coding agents
Agent frameworks
API reference
Introduction
Error handling
Responses
Responses
Overview
Create a response
Retrieve a response
Delete a response
Cancel a response
Count input tokens
Schemas
Chat completions
Chat completions
Overview
Create a chat completion
Schemas
Messages
Messages
Overview
Create a message
Count tokens
Schemas
Files
Files
Overview
Upload a file
List files
Retrieve a file
Retrieve file content
Delete a file
Schemas
Images
Images
Overview
Generate an image
Edit an image
Schemas
Videos
Videos
Overview
Create a video
List videos
Retrieve a video
Download video content
Schemas
Voice
Voice
Overview
Transcribe a recording
Transcribe in realtime
Schemas
Models
Models
Overview
List models
Retrieve a model
Schemas
Status
Help
Help Center
Image generation with Muse Image
Muse Image 2
is Meta's most capable image generation model. It generates and edits images from text and up to 10 input images, with clean lettering and people and products that stay recognizable from one image to the next. It also pairs with
Muse Video 2
: create the look as an image, then bring it to life with video.
Everything on this page is about Muse Image 2 (
muse-image-2.0
), except the
Muse Image 1
section at the end, which covers the earlier model,
muse-image-1.0
.
For agents: read the image generation skill
The
image generation skill
contains additional guidance to accompany this page. If you're making references for Muse Video 2, also read the
video generation skill
.
How it works
Model ID
:
muse-image-2.0
.
Generate
:
POST /v1/images/generations
makes an image from a prompt.
Edit and combine
:
POST /v1/images/edits
changes an image, or combines up to 10.
Authenticate
: send your
API key
as a bearer token.
Each call returns the finished image in one response, as base64. The endpoints have the same paths as the OpenAI Images API, so the OpenAI SDK works when you point it at
https://api.meta.ai/v1
. Muse Image 2 isn't available on the Responses API or Chat Completions.
What you can do
Generate
: describe an image and get it back: realistic photos, posters and graphics with clean lettering, diagrams and infographics, and assets for websites, games and products.
Edit
: send an image and say what to change. The rest stays as it was.
Combine
: send several images and say how they fit together, such as the character from one image in the place from another. Name them
@Image1
,
@Image2
and so on in the prompt.
Make references for video
: character sheets, locations and first frames for
Muse Video 2
.
Strengths and limitations
Consistency
: input images keep a person or a product recognizable in new settings, lighting and poses.
One request at a time
: each request stands alone, and the API keeps no history between requests. To make another change, send the edited image back with the next instruction.
Sizes
: any aspect ratio from 1:4 to 4:1, up to about 4.6 million pixels. See
Choose a size
.
Output
: one to 10 images per request.
Request parameters
Parameter
What it does
How to use it
model
muse-image-2.0
.
prompt
What to make or change. On
images/edits
, name input images as
@Image1
,
@Image2
and so on.
Describe the subject, setting, style and framing. Put any words that should appear in the image in quotes.
image
or
images
images/edits
only. Up to 10 input images:
image
as files with the OpenAI SDK, or
images
as
file_id
or
image_url
items in a JSON body.
Edit an image, combine several, or keep a character, product or style consistent.
size
The output size in pixels, as
"WxH"
, such as
"1280x720"
. See
Choose a size
.
n
The number of images, 1 to 10. Default 1.
output_format
"webp"
(default),
"png"
or
"jpeg"
.
response_format
"b64_json"
, the default and only value: the image comes back as base64 in
data[].b64_json
.
safety_identifier
A stable ID for the end user behind the request, up to 64 characters.
Send it when your app makes requests for its users. See
Identify your end users
.
Choose a size
Format
:
"WxH"
in pixels, such as
"1280x720"
. A ratio such as
"16x9"
returns
400
.
Shape
: any aspect ratio from 1:4 to 4:1.
Pixels
: 262,144 to 4,608,000 in total, counting each side rounded up to a multiple of 16. That's 512x512 to 2144x2144 for a square, and up to about 2848x1600 at 16:9.
Exact size
: a size within these limits comes back exactly as you asked, even when a side isn't a multiple of 16.
Other sizes
: return
400
, with the closest supported size in the message.
No
size
, or
"auto"
: the model picks the shape from your prompt, at up to about 2.6 million pixels, such as
1600x1600
for a square or
2048x1152
for 16:9.
Edits
: an edit of one image usually keeps that image's shape, at its size or larger.
Safety
Requests and generated images are checked against Meta's content policy.
Famous people and characters
: A-list celebrities, national politicians and iconic characters from major film studios are blocked.
Always blocked
: sexual content involving minors, sexual or humiliating content of real people, realistic deceptive content such as fake endorsements, and instructions for real-world harm.
Blocked requests
: return
400
with the code
content_policy_violation
, so you or your agent can revise the prompt or the input images.
Identify your end users
When your app makes requests for its users, such as your customers or players, send a safety identifier with each request. You don't need one for requests you make for yourself, such as while you build and test. It ties the request to the end user behind it, so if someone misuses your app, enforcement can target that user rather than your whole app. It's optional but highly recommended. If your team must identify its end users, a request without one returns
400
.
Set
safety_identifier
to a stable value that uniquely identifies the user in your system, up to 64 characters. Use a privacy-preserving value, such as a hash of your internal user ID, not a name or an email address.
Python (OpenAI SDK)
response
=
client
.
images
.
generate
(
model
=
"muse-image-2.0"
,
prompt
=
'A retro travel poster of Lisbon at dusk, with the words "Lisboa" in bold serif type.'
,
safety_identifier
=
"a1b2c3d4"
,
# e.g. a hash of your internal user ID
)
images/edits
takes it too, in a JSON body or with the OpenAI SDK's
images.edit
. The images endpoints also accept
user
, OpenAI's older field for the same purpose. If you send both,
safety_identifier
takes precedence.
Data retention
Muse Image 2 is covered by
zero data retention (ZDR)
. See that article for what ZDR means for your team's requests.
Examples
Generate an image
Python (OpenAI SDK)
Python (OpenAI SDK)
TypeScript (OpenAI SDK)
TypeScript (OpenAI SDK)
Python (requests)
Python (requests)
curl
curl
python
import
base64
import
os
​
from
openai
import
OpenAI
​
client
=
OpenAI
(
base_url
=
"https://api.meta.ai/v1"
,
api_key
=
os
.
environ
[
"MODEL_API_KEY"
]
,
)
​
response
=
client
.
images
.
generate
(
model
=
"muse-image-2.0"
,
prompt
=
'A retro travel poster of Lisbon at dusk, with the words "Lisboa" in bold serif type.'
,
size
=
"1024x1536"
,
)
​
with
open
(
"lisboa.webp"
,
"wb"
)
as
f
:
f
.
write
(
base64
.
b64decode
(
response
.
data
[
0
]
.
b64_json
)
)
typescript
import
{
writeFileSync
}
from
'node:fs'
;
import
OpenAI
from
'openai'
;
​
const
apiKey
=
process
.
env
.
MODEL_API_KEY
;
if
(
!
apiKey
)
{
throw
new
Error
(
'MODEL_API_KEY is not set'
)
;
}
​
const
client
=
new
OpenAI
(
{
baseURL
:
'https://api.meta.ai/v1'
,
apiKey
,
}
)
;
​
const
response
=
await
client
.
images
.
generate
(
{
model
:
'muse-image-2.0'
,
prompt
:
'A retro travel poster of Lisbon at dusk, with the words "Lisboa" in bold serif type.'
,
size
:
'1024x1536'
,
}
)
;
​
writeFileSync
(
'lisboa.webp'
,
Buffer
.
from
(
response
.
data
!
[
0
]
.
b64_json
!
,
'base64'
)
)
;
python
import
base64
import
os
​
import
requests
​
response
=
requests
.
post
(
"https://api.meta.ai/v1/images/generations"
,
headers
=
{
"Authorization"
:
f"Bearer {os.environ['MODEL_API_KEY']}"
,
"Content-Type"
:
"application/json"
,
}
,
json
=
{
"model"
:
"muse-image-2.0"
,
"prompt"
:
'A retro travel poster of Lisbon at dusk, with the words "Lisboa" in bold serif type.'
,
"size"
:
"1024x1536"
,
}
,
)
response
.
raise_for_status
(
)
​
with
open
(
"lisboa.webp"
,
"wb"
)
as
f
:
f
.
write
(
base64
.
b64decode
(
response
.
json
(
)
[
"data"
]
[
0
]
[
"b64_json"
]
)
)
shell
curl -X POST
"https://api.meta.ai/v1/images/generations"
\
-H
"Authorization: Bearer $MODEL_API_KEY"
\
-H
"Content-Type: application/json"
\
-d
'{
"model"
:
"muse-image-2.0"
,
"prompt"
:
"A retro travel poster of Lisbon at dusk, with the words \"Lisboa\" in bold serif type."
,
"size"
:
"1024x1536"
}
'
The response carries the image as base64:
json
{
"created"
:
1797465600
,
"data"
: [{
"b64_json"
:
"UklGR..."
}],
"output_format"
:
"webp"
,
"size"
:
"1024x1536"
}
data
: one entry per image, with the image as base64 in
b64_json
.
output_format
: the format of the returned image.
size
: the size of the returned image.
Edit an image
Send the image to
images/edits
with a prompt that says what to change. With the OpenAI SDK, pass the image file as
image
, exactly like OpenAI's
images.edit
:
Python (OpenAI SDK)
import
base64
import
os
​
from
openai
import
OpenAI
​
client
=
OpenAI
(
base_url
=
"https://api.meta.ai/v1"
,
api_key
=
os
.
environ
[
"MODEL_API_KEY"
]
,
)
​
with
open
(
"street.webp"
,
"rb"
)
as
image
:
response
=
client
.
images
.
edit
(
model
=
"muse-image-2.0"
,
prompt
=
"Make it night, with the shop windows lit."
,
image
=
image
,
)
​
with
open
(
"street-night.webp"
,
"wb"
)
as
f
:
f
.
write
(
base64
.
b64decode
(
response
.
data
[
0
]
.
b64_json
)
)
Over raw HTTP, send a JSON body instead, with an
images
array. Give each image in one of these ways:
file_id
: a file you uploaded with the
Files API
, with
purpose
set to
user_data
. Use this for your own images.
image_url
with a data URL
: the image as base64, such as
data:image/png;base64,...
.
image_url
with a public URL
: Model API downloads the image. Some sites don't allow the download, which returns
400
. Upload the image instead.
The OpenAI SDK always uploads files as
multipart/form-data
, so use
requests
or curl for the JSON body. These samples upload the image first, then edit it by its
file_id
:
Python (requests)
Python (requests)
curl
curl
python
import
base64
import
os
​
import
requests
​
headers
=
{
"Authorization"
:
f"Bearer {os.environ['MODEL_API_KEY']}"
}
​
# 1. Upload the image
with
open
(
"street.jpg"
,
"rb"
)
as
image
:
upload
=
requests
.
post
(
"https://api.meta.ai/v1/files"
,
headers
=
headers
,
data
=
{
"purpose"
:
"user_data"
}
,
files
=
{
"file"
:
image
}
,
)
upload
.
raise_for_status
(
)
file_id
=
upload
.
json
(
)
[
"id"
]
​
# 2. Edit it by its file ID
response
=
requests
.
post
(
"https://api.meta.ai/v1/images/edits"
,
headers
=
headers
,
json
=
{
"model"
:
"muse-image-2.0"
,
"prompt"
:
"Make it night, with the shop windows lit."
,
"images"
:
[
{
"file_id"
:
file_id
}
]
,
}
,
)
response
.
raise_for_status
(
)
​
with
open
(
"street-night.webp"
,
"wb"
)
as
f
:
f
.
write
(
base64
.
b64decode
(
response
.
json
(
)
[
"data"
]
[
0
]
[
"b64_json"
]
)
)
shell
# 1. Upload the image and note the "id" it returns, such as file-abc123
curl -X POST
"https://api.meta.ai/v1/files"
\
-H
"Authorization: Bearer $MODEL_API_KEY"
\
-F purpose=user_data \
-F file=@street.jpg
​
# 2. Edit it by its file ID
curl -X POST
"https://api.meta.ai/v1/images/edits"
\
-H
"Authorization: Bearer $MODEL_API_KEY"
\
-H
"Content-Type: application/json"
\
-d
'{
"model"
:
"muse-image-2.0"
,
"prompt"
:
"Make it night, with the shop windows lit."
,
"images"
:
[
{
"file_id"
:
"file-abc123"
}
]
}
'
Combine images
Send up to 10 images and say how they fit together. With the OpenAI SDK, pass a list of files as
image
. Over raw HTTP, list them in
images
. Name each image in the prompt as
@Image1
,
@Image2
and so on, in the order you send them, and say what each one is for:
json
{
"model"
:
"muse-image-2.0"
,
"prompt"
:
"The woman from @Image1 sitting at the café in @Image2, golden hour."
,
"images"
: [
{
"file_id"
:
"file-abc123"
},
{
"file_id"
:
"file-def456"
}
],
"size"
:
"1536x1024"
}
Make references for Muse Video 2
Character sheets, locations and first frames make good reference images for
Muse Video 2
. Images are faster and cheaper to iterate on than video, so settle the look here first. Make a first frame at the video's aspect ratio, such as
size: "1280x720"
for a 16:9 video. For what makes a good character sheet or keyframe, see the
video generation skill
.
Recover from errors
Error
What to do
400 content_policy_violation
Revise the prompt or input images. See
Safety
.
400
with
param
Fix the named parameter.
429
You've hit your
rate limit
. Back off and retry.
Muse Image 1
Muse Image 1 (
muse-image-1.0
) is the earlier Muse Image model. It generates and edits images on the same
/v1/images/generations
and
/v1/images/edits
endpoints, and differs from Muse Image 2 in four ways:
Built-in search
: before it renders, it can search the web for visual references, such as real places, products and logos, look up current facts, and run code to lay out charts and infographics. It's on by default and included in the
per-image price
. It isn't a tool you add: a
web_search
tool returns
400
.
Conversations
: on the
Responses API
, send text and reference images, then refine the result turn by turn.
Controls
: turn its built-in tools off, or trade some polish for speed with
reasoning_strength
.
Sizes and tags
:
size
sets the aspect ratio rather than the exact pixel size, and
@Image1
-style tags aren't supported.
Choose a size
and
Combine images
describe Muse Image 2.
Refine across turns
The API keeps the conversation for you (
store
defaults to
true
). Chain each turn by passing the previous response's
id
as
previous_response_id
, and send only the new instruction:
Python (OpenAI SDK)
import
os
​
from
openai
import
OpenAI
​
client
=
OpenAI
(
base_url
=
"https://api.meta.ai/v1"
,
api_key
=
os
.
environ
[
"MODEL_API_KEY"
]
,
)
​
# Turn 1: generate
t1
=
client
.
responses
.
create
(
model
=
"muse-image-1.0"
,
input
=
"a red fox trotting through fresh snow, golden hour"
,
)
​
# Turn 2: refine, chaining from the previous response
t2
=
client
.
responses
.
create
(
model
=
"muse-image-1.0"
,
previous_response_id
=
t1
.
id
,
input
=
"now make it night, with the aurora overhead"
,
)
Each image comes back in the response's
output
as an
image_generation_call
item, with the base64 image in
result
. Pick it by
type
, not by position: the output can also hold a
reasoning
summary and a
message
.
Control the tools and reasoning
enable_image_search
,
enable_web_search
,
enable_shell
: all on by default. Set one to
false
to turn that tool off. On the images endpoints they go in a
tool_enablement
object; on the Responses API, they're fields of an
image_generation
tool in
tools
.
reasoning_strength
:
"high"
(the default) refines the image over several passes.
"low"
returns after one, for faster results at the same price.
json
{
"model"
:
"muse-image-1.0"
,
"prompt"
:
"a watercolor red fox in a snowy forest"
,
"reasoning_strength"
:
"low"
,
"tool_enablement"
: {
"enable_web_search"
:
false
,
"enable_shell"
:
false
}
}
With the OpenAI SDK, pass these through
extra_body
. Turning tools off can speed up prompts that don't need real-world references or current facts.
Next steps
Bring your images to life
: pass your character sheets and first frames to
Muse Video 2
and build a film shot by shot.
Plan your budget
: see
Muse Image 2 pricing
for what each image costs.
See the full schema
: the Images API reference has the complete
generation
and
edit
request and response shapes.
On this page