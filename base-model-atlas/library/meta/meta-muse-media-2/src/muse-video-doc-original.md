# muse-video-doc · 官方原文

来源：https://dev.meta.ai/docs/muse-video

Video generation with Muse Video 2 - Meta Model API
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
Video generation with Muse Video 2
Muse Video 2
generates video with audio from a text prompt and reference images, video and audio. Build a film shot by shot: create a clip, continue it into the next shot, and keep characters consistent across scenes with the references you pass.
For agents: read the video generation skill
The
video generation skill
contains additional guidance to accompany this page.
How it works
Model ID
:
muse-video-2.0
.
Create a job
:
POST /v1/videos
takes a JSON body with the fields under
Request parameters
and returns a job straight away.
Check it
: poll
GET /v1/videos/{video_id}
until its
status
is
completed
, then download the MP4 from
GET /v1/videos/{video_id}/content
.
GET /v1/videos
lists your project's videos.
Authenticate
: send your
API key
as a bearer token.
A render usually takes one to four minutes. A finished video is kept for 30 days after the job ends, then deleted, so download it within that time. Deleting a project also deletes its videos. The OpenAI SDK's
videos.create
sends a multipart form, which the endpoint rejects, so call the API over HTTP, as the
examples
do.
What you can do
Each request makes one clip, from 4 to 30 seconds long, with sound:
Create
: make a clip from a prompt, with reference images for characters, products, places, a style or the first frame.
Continue
: pass a clip as
previous_video
and describe what happens next. The new clip picks up from its final frame.
Edit
: pass a clip in
reference_videos
and say what to change, such as a new style, an added or removed object, or a new camera move.
Match a voice or reuse audio
: pass voice or music clips in
reference_audios
.
Strengths and limitations
Muse Video 2 is trained for cinematic scenes: synchronized dialogue and sound effects, characters that stay consistent from references, and continuations from one shot to the next.
Character identity
: references keep a character consistent, but not always exactly.
Voices
: audio quality can vary, and a voice can change from one clip to the next.
Music
: melody and tempo may not carry over cleanly when you continue a clip. For one consistent score, replace the music track of the joined video afterwards.
Request parameters
Parameter
What it does
How to use it
model
muse-video-2.0
.
prompt
What happens in the clip. Name inputs as
@Image1
,
@Video1
and
@Audio1
: tags are case-sensitive, and each kind counts from 1 in the order you list them. Call the clip in
previous_video
"the previous video".
Write it like a shot: who, where, what happens, and the camera. Put dialogue in quotes, word for word, with the speaker.
reference_images
Up to 20 images, each a
file_id
or an
image_url
.
Anything that must look specific: a face, a product, a place, a style or the first frame.
reference_videos
Up to 5 videos, each a
video_url
, a
file_id
or a
video_id
.
Edit a video, restyle it, or copy a camera move.
reference_audios
Up to 5 voice or music clips, each an
audio_url
or a
file_id
.
A voice to keep consistent across clips, or a song or line to reuse.
previous_video
A clip to continue from its final frame, as a
video_url
, a
file_id
or a
video_id
.
Use it whenever the next shot follows on, and describe only what happens next.
duration
The clip's length in whole seconds, from 4 to 30. Default 10.
Pick the length the story in this clip needs. For anything longer than 30 seconds, chain continuations.
ratio
16:9
(the default),
9:16
,
4:3
,
3:4
,
1:1
or
21:9
.
Keep it the same across a sequence.
resolution
720p
, the default and only value.
safety_identifier
A stable ID for the end user behind the request, up to 64 characters.
Send it when your app makes requests for its users. See
Identify your end users
.
Output sizes at 720p:
ratio
size
16:9
1280x720
9:16
720x1280
4:3
960x720
3:4
720x960
1:1
720x720
21:9
1680x720
The output is an MP4 with H.264 video at 24 fps and an AAC audio track.
Input video
A reference video or
previous_video
that breaks one of these rules fails the request with a message that names it. Check them before you send.
Container
: MP4 or MOV.
Size
: exactly one of the output sizes above. Resize the clip first.
Frame rate
: exactly 24 fps. Convert the clip first.
Rotation
: no rotation metadata, which phone videos often carry. Apply the rotation to the pixels first.
Length
: each clip at least 4 seconds, and all input video in a request at most 30 seconds in total.
For example, to convert a 16:9 clip to 1280x720 at 24 fps with ffmpeg:
shell
ffmpeg -i
in
.mov -vf
"scale=1280:720,fps=24"
out.mp4
Safety
Safety checks look at your prompt, your reference media and the generated video together, against Meta's content policy. Because each generation is different, the same prompt can produce a video that fails the check on one run and one that passes on another.
Famous people and characters
: A-list celebrities, national politicians and iconic characters from major film studios are blocked, whether the prompt names them or a reference image shows them.
Always blocked
: sexual content involving minors, sexual or humiliating content of real people, realistic deceptive content such as fake endorsements, and instructions for real-world harm.
Blocked videos
: the check runs once the video is generated, so a blocked video ends with
"status": "failed"
and an
error
whose
code
is
content_policy_violation
and whose
retryable
is
false
. A reference image refused when you send the request returns
400
with the same code instead. Either way, you or your agent can revise the prompt or the references.
Block reasons
: a blocked video's
error
can also carry
block_reasons
, one entry for each rule it crossed, each with a
rule
and a
content_type
, such as
known_entity
and
known_character
.
Identify your end users
When your app makes requests for its users, such as your customers or players, send a safety identifier with each request. You don't need one for requests you make for yourself, such as while you build and test. It ties the request to the end user behind it, so if someone misuses your app, enforcement can target that user rather than your whole app. It's optional but highly recommended. If your team must identify its end users, a request without one returns
400
.
Set
safety_identifier
to a stable value that uniquely identifies the user in your system, up to 64 characters. Use a privacy-preserving value, such as a hash of your internal user ID, not a name or an email address.
json
{
"model"
:
"muse-video-2.0"
,
"prompt"
:
"A lighthouse keeper climbs the spiral stairs at dawn, lantern in hand."
,
"safety_identifier"
:
"a1b2c3d4"
}
Data retention
Muse Video 2 isn't covered by
zero data retention (ZDR)
. A job keeps your inputs and the finished video so that you can download it.
Examples
Create a clip from a prompt
Create the job, poll it until it finishes, then download the clip.
Python (requests)
Python (requests)
curl
curl
python
import
os
import
time
​
import
requests
​
BASE_URL
=
"https://api.meta.ai/v1"
headers
=
{
"Authorization"
:
f"Bearer {os.environ['MODEL_API_KEY']}"
}
​
# 1. Create the job
job
=
requests
.
post
(
f"{BASE_URL}/videos"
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
"muse-video-2.0"
,
"prompt"
:
'Night, a roadside diner. A trucker slams his plate down: "I said no onions."'
,
"duration"
:
10
,
"ratio"
:
"16:9"
,
}
,
)
job
.
raise_for_status
(
)
video
=
job
.
json
(
)
​
# 2. Poll until the job finishes
while
video
[
"status"
]
in
(
"queued"
,
"in_progress"
)
:
time
.
sleep
(
15
)
poll
=
requests
.
get
(
f"{BASE_URL}/videos/{video['id']}"
,
headers
=
headers
)
poll
.
raise_for_status
(
)
video
=
poll
.
json
(
)
​
if
video
[
"status"
]
==
"failed"
:
raise
RuntimeError
(
video
[
"error"
]
[
"message"
]
)
​
# 3. Download the MP4
content
=
requests
.
get
(
f"{BASE_URL}/videos/{video['id']}/content"
,
headers
=
headers
)
content
.
raise_for_status
(
)
with
open
(
"shot1.mp4"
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
content
.
content
)
shell
# 1. Create the job
curl -X POST
"https://api.meta.ai/v1/videos"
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
"muse-video-2.0"
,
"prompt"
:
"Night, a roadside diner. A trucker slams his plate down: \"I said no onions.\""
,
"duration"
:
10
,
"ratio"
:
"16:9"
}
'
​
# 2. Poll until "status" is "completed"
curl
"https://api.meta.ai/v1/videos/video_abc123"
\
-H
"Authorization: Bearer $MODEL_API_KEY"
​
# 3. Download the MP4
curl
"https://api.meta.ai/v1/videos/video_abc123/content"
\
-H
"Authorization: Bearer $MODEL_API_KEY"
\
-o shot1.mp4
The create call returns the job straight away:
json
{
"type"
:
"video"
,
"id"
:
"video_abc123"
,
"object"
:
"video"
,
"model"
:
"muse-video-2.0"
,
"status"
:
"queued"
,
"progress"
:
0
,
"created_at"
:
1797465600
,
"size"
:
"1280x720"
,
"seconds"
:
"10"
}
Poll every 10 to 20 seconds.
Guide a clip with reference images
Pass up to 20 images in
reference_images
. Each item is the
file_id
of a file you uploaded with the
Files API
, or an
image_url
with a base64 data URL or a public URL. Some sites don't allow Model API to download an image, which returns
400
, so upload your own images. Name each one in the prompt as
@Image1
,
@Image2
and so on, in the order you list them, and say what it's for.
json
{
"model"
:
"muse-video-2.0"
,
"prompt"
:
"The detective cat from @Image1 walks into the bar from @Image2 and orders a milk."
,
"reference_images"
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
"duration"
:
10
,
"ratio"
:
"16:9"
}
A tag for media the request doesn't include, such as
@Image3
with two images, returns
400
before any work starts.
Character sheets, locations and first frames make good references, and
Muse Image 2
is a quick way to make them.
Continue a clip
Pass the clip as
previous_video
, as a
video_url
, a
file_id
or, for a clip Muse Video 2 made, its
video_id
, with no need to download it, and describe only what happens next.
json
{
"model"
:
"muse-video-2.0"
,
"prompt"
:
"Continue. The cook from @Image1 walks out of the kitchen, wiping his hands: \"Then order something else.\""
,
"previous_video"
: {
"video_id"
:
"video_abc123"
},
"reference_images"
: [{
"file_id"
:
"file-abc123"
}],
"duration"
:
10
,
"ratio"
:
"16:9"
}
Name it in the prompt
: call it "the previous video".
@Video
tags name only the clips in
reference_videos
.
The output is only the new clip
:
GET /v1/videos/{video_id}/content
returns the new footage, not the whole sequence. Join it to the previous clip yourself, for example with ffmpeg.
Match the shape
: the previous clip must be exactly the output size for your
ratio
, at 24 fps. See
Input video
.
Planning a sequence, keeping characters consistent and joining clips cleanly are in the
video generation skill
.
Edit a video
Pass the video in
reference_videos
and say what to change: restyle it, add, remove or replace an object or a character, add visual or sound effects, or change the camera or the motion. Each item is a
video_url
, a
file_id
, or the
video_id
of a completed video your project made.
json
{
"model"
:
"muse-video-2.0"
,
"prompt"
:
"Restyle @Video1 as a hand-painted watercolor. Keep the camera move."
,
"reference_videos"
: [{
"video_id"
:
"video_abc123"
}],
"duration"
:
10
,
"ratio"
:
"16:9"
}
Length and shape
: the output's length and shape come from
duration
and
ratio
, not from the clip. For a same-length edit, set them to match the clip.
Audio
: an edit makes new audio unless you ask to keep it. To keep the clip's sound unchanged, end the prompt with a line such as
Keep @Video1's original audio unchanged.
For full audio quality, also put the original track back on the result afterwards.
Match a voice or reuse audio
Pass up to 5 voice or music clips in
reference_audios
and name them
@Audio1
,
@Audio2
and so on in the prompt. Each item is an
audio_url
(a URL or a base64 data URL) or the
file_id
of a file you uploaded, up to 128 MiB in all. Use WAV for the best quality, or send an MP3 you already have as it is.
json
{
"model"
:
"muse-video-2.0"
,
"prompt"
:
"The robot from @Image1 stands on a lighthouse balcony at dusk and says, in the voice from @Audio1: \"The storm is coming, and the lamp must stay lit.\" No music."
,
"reference_images"
: [{
"file_id"
:
"file-abc123"
}],
"reference_audios"
: [{
"audio_url"
:
"https://example.com/voice.wav"
}],
"duration"
:
6
,
"ratio"
:
"16:9"
}
Say what each clip is for, such as "she speaks in the voice from @Audio1". For voice cloning, lip sync and songs, see the
video generation skill
.
To use a clip as the soundtrack exactly as it is, end the prompt with a line such as
Copy the audio from @Audio1 as is.
The skill lists the lines that work. Audio copying works for new clips and edits, but not when you continue a clip: naming a soundtrack to copy in a request with
previous_video
fails the job with
invalid_request
.
Read the job
GET /v1/videos/{video_id}
returns the job. When it has finished:
json
{
"type"
:
"video"
,
"id"
:
"video_abc123"
,
"object"
:
"video"
,
"model"
:
"muse-video-2.0"
,
"status"
:
"completed"
,
"progress"
:
100
,
"created_at"
:
1797465600
,
"completed_at"
:
1797465655
,
"prompt"
:
"Night, a roadside diner. A trucker slams his plate down: \"I said no onions.\""
,
"size"
:
"1280x720"
,
"seconds"
:
"10"
}
status
:
queued
,
in_progress
,
completed
or
failed
.
progress
: 0 until the job finishes, then 100. It doesn't count up during the render, so track the job by
status
.
seconds
and
size
: the length and size of the clip, set by
duration
and
ratio
.
error
: present when
status
is
failed
, with a
code
, a
message
, and
retryable
, which says whether sending the same request again may succeed.
To list your project's videos, newest first, call
GET /v1/videos
. Pass
limit
and, while the response's
has_more
is
true
, its
cursor
to get the next page.
Recover from errors
Error
What to do
400 content_policy_violation
A reference image was refused. Replace it, or revise the prompt. See
Safety
.
400
with
param
Fix the named parameter. The message names the field to use when you send one this model doesn't take, such as
seconds
for
duration
.
"status": "failed"
with
service_overloaded
The service was too busy to start the render. Wait a few minutes, then send the request again.
"status": "failed"
Read
error.message
. If
error.retryable
is
true
, send the request again: a retry creates a new video. If it's
false
, fix the request first: revise the prompt or references when
error.code
is
content_policy_violation
(see
Safety
), or fix an
input video
that breaks a rule.
429
You've hit your
rate limit
. Back off and retry.
Next steps
Get better results
: the
video generation skill
has the model team's prompting best practices and a troubleshooting table.
Design your characters first
: build character sheets, locations and first frames with
Muse Image 2
, then pass them as reference images to keep every shot on-model.
Plan your budget
: see
Muse Video 2 pricing
for what each second of video costs.
Make videos from your coding agent
: ask
Muse Code
for a clip and it calls Muse Video 2 for you.
Handle failures in production
: wire the retry and backoff patterns from
error handling
into your polling loop.
On this page