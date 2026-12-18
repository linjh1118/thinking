# Official text extraction

Source: https://dev.meta.ai/docs/muse-realtime-voice

Speech to speech with Muse Realtime Voice - Meta Model API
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
Code execution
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
Muse Realtime Voice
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
Muse Realtime Voice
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
Speech to speech with Muse Realtime Voice
Give a voice to your agent.
Muse Realtime Voice
is Meta's speech-to-speech model on Meta Model API, built for natural conversation in agentic settings. Keep your agent's tools, policies and workflow, and let Muse Realtime Voice handle the conversation: when a request needs a lookup, deeper reasoning or an action, it delegates the work to your agent, or to a Muse model that calls your tools. It's available in 11 languages: English, French, German, Spanish, Portuguese, Italian, Mandarin, Japanese, Korean, Hindi and Malay.
A voice for the agent you already run.
Connect your own agent through
client-side delegation
, or give a Muse model your tools through
server-side delegation
. Your tools, policies and workflow stay as they are.
Works while it talks.
Delegated work runs in the background while the conversation carries on, and the voice model tells the user the result in its own words.
Conversation on your terms.
Choose from over 200
voices
, set the persona and the flow of the conversation in your instructions, and choose how long the model
waits before it replies
.
How a session works
A session is one WebSocket connection that carries one conversation.
Connect and configure.
Open the WebSocket and send the handshake as the first JSON frame: your key, the model, and the session settings.
Stream audio in.
Send microphone audio as
input_audio_buffer.append
events.
Take turns.
The model listens until the user finishes a turn, then replies. When the user starts speaking during a reply, the reply stops.
Stream audio out.
Play each
response.output_audio.delta
chunk as it arrives. Transcripts of both sides arrive as events too.
Delegate.
When a request needs a lookup, deeper reasoning or an action, the voice model tells the user it's on it, hands the request off and keeps talking while the work runs. Your agent does the work in
client-side delegation
; a Muse model does it through the Responses API in
server-side delegation
. Delegation is off unless you set
session.delegation
in the handshake. Without it, the model answers from its own knowledge alone: it can't look anything up, and it can answer a request for live information, such as the weather, with details it made up.
Because each turn is discrete, you control what happens between turns: you can hold a reply or add context before the model speaks.
Keep your key on your server
Your Model API key goes in the handshake, so whatever opens the WebSocket holds your key. Where you connect from depends on who will be talking:
Only you, on your own computer.
Connect directly, as the
quickstart
does. This suits trying the model out, and scripts and tools that only you run.
Anyone else
, such as your customers, testers or colleagues. Connect from a server you run, through a relay that checks who's connecting: build your own, or use a voice agent framework such as LiveKit or Pipecat. Never put the key in a web page or an app: anyone who finds it can use it, and their usage bills to you. See
Put voice in front of your users
.
Quickstart
The quickstart runs on your own computer with your own key, so it connects directly. To let other people talk to your app,
put a relay or a framework in front of it
.
Before you begin:
Create a key in the
Model API dashboard
. Copy the key when it is shown.
Install Python 3.9 or later, then run
python -m pip install websockets sounddevice
. On Linux, also install PortAudio, which
sounddevice
uses (
libportaudio2
on Debian and Ubuntu).
Export your key:
bash
export
MODEL_API_KEY=
"<your-api-key>"
This example holds a spoken conversation through your default microphone and speakers until you press Ctrl+C. It can also answer from the web: through
server-side delegation
, the voice model hands questions that need current information to
Muse Ember
, which searches the web, so your key needs access to
muse-ember-1.1
too. Use headphones: the example doesn't cancel echo, so through speakers the model hears its own voice and treats it as you interrupting.
python
import asyncio
import base64
import json
import os
import threading
import uuid
​
import sounddevice as sd
import websockets
​
API_KEY = os.environ["MODEL_API_KEY"]
URL = "wss://api.meta.ai/v1/voice/realtime"
MODEL = "muse-realtime-voice-1.0"
​
RATE = 24_000
FRAME_SAMPLES = RATE * 40 // 1000  # 40 ms of audio per frame
​
HANDSHAKE = {
"model": MODEL,
"authorization": {"access_token": API_KEY},
"session": {
"instructions": "You are a friendly assistant. Keep answers short.",
"audio": {
"input": {
"format": {"type": "audio/pcm", "rate": RATE},
"turn_detection": {
"create_response": True,
"vad_settings": {"type": "native_vad", "endpointing_delay_ms": 600},
},
},
"output": {"format": {"type": "audio/pcm", "rate": RATE}},
},
"delegation": {
"type": "RESPONSES",
"responses": {"model": "muse-ember-1.1", "tools": [{"type": "web_search"}]},
},
},
}
​
​
def client_event(event_type: str, **fields) -> str:
return json.dumps(
{
"event_id": f"evt_{uuid.uuid4().hex}",
"type": event_type,
"message": {"type": event_type, **fields},
}
)
​
​
async def converse() -> None:
async with websockets.connect(URL, open_timeout=30, max_size=None) as ws:
await ws.send(json.dumps(HANDSHAKE))
first = json.loads(await ws.recv())
if first.get("type") != "session.created":
raise RuntimeError(f"Handshake failed: {first}")
print("Connected. Start talking, and press Ctrl+C to stop.")
​
loop = asyncio.get_running_loop()
mic_queue: asyncio.Queue[bytes] = asyncio.Queue()
playback = bytearray()
playback_lock = threading.Lock()
interrupted = False
​
def on_mic(indata, frames, time_info, status):
loop.call_soon_threadsafe(mic_queue.put_nowait, bytes(indata))
​
def on_speaker(outdata, frames, time_info, status):
with playback_lock:
chunk = bytes(playback[: len(outdata)])
del playback[: len(outdata)]
outdata[:] = chunk.ljust(len(outdata), b"\x00")
​
async def send_audio() -> None:
while True:
pcm = await mic_queue.get()
audio = base64.b64encode(pcm).decode()
await ws.send(client_event("input_audio_buffer.append", audio=audio))
​
async def receive_events() -> None:
nonlocal interrupted
async for raw in ws:
event = json.loads(raw)
message = event.get("message", {})
event_type = event.get("type")
​
if event_type == "response.created":
interrupted = False
elif event_type == "response.output_audio.delta":
if not interrupted:
with playback_lock:
playback.extend(base64.b64decode(message["delta"]))
elif event_type == "input_audio_buffer.speech_started":
# The user started talking: stop the current reply and drop
# the rest of its audio.
interrupted = True
with playback_lock:
playback.clear()
elif event_type == "conversation.item.input_audio_transcription.completed":
print(f"You: {message['transcript']}")
elif event_type == "response.output_audio_transcript.done":
print(f"Model: {message['transcript']}")
elif event_type == "error":
print(f"Error: {message['error']['message']}")
​
with sd.RawInputStream(
samplerate=RATE,
channels=1,
dtype="int16",
blocksize=FRAME_SAMPLES,
callback=on_mic,
), sd.RawOutputStream(
samplerate=RATE,
channels=1,
dtype="int16",
callback=on_speaker,
):
await asyncio.gather(send_audio(), receive_events())
​
​
try:
asyncio.run(converse())
except KeyboardInterrupt:
pass
A conversation looks like this in the terminal:
text
Connected. Start talking, and press Ctrl+C to stop.
You: What's a good name for a golden retriever?
Model: How about Sunny? It suits a dog with a golden coat and a cheerful mood.
Ask something that needs the web, such as today's news, and the model says it's checking, then gives the answer in a second reply.
Put voice in front of your users
When other people talk to your app, their devices don't connect to Muse Realtime Voice themselves. The handshake carries your Model API key, so the connection has to start on a server you control, which relays audio between your users and Muse Realtime Voice. You have two ways to run it:
Build your own relay.
Your users' devices connect to a WebSocket server of yours, which checks who they are, opens the session with Muse Realtime Voice and passes events between the two. You write the client's audio capture and playback. See
Build a relay
.
Use a voice agent framework.
LiveKit
(opens in new tab)
and
Pipecat
(opens in new tab)
both support Muse Realtime Voice and can act as your relay. Each runs your agent on your server, where it holds the key, and gives you client SDKs for the web, iOS and Android that stream audio to it over WebRTC, with echo cancellation and playback handled for you. Choose a framework if you don't want to build and run the audio path yourself.
Build a relay
A relay sits between your users and Muse Realtime Voice:
Check who's connecting.
Authenticate each connection with your app's own sign-in, such as a session cookie, before opening a session. Without that, anyone who finds the relay can use your key.
Build the handshake on the server.
Your server sets the key, the instructions, delegation and every other setting, so a user can't change them. The device sends only events.
Forward only the events the device needs.
For a hands-free conversation, that's
input_audio_buffer.append
, and
response.cancel
if your app has a stop button. Drop everything else.
End both connections together.
When the user's device disconnects, close the session too, rather than leaving it open until the
idle timeout
: a session is
billed
for as long as it's connected. Limit how many sessions each user can open at once.
Handle delegation on the server.
With
client-side delegation
, your agent and its tools run next to the relay, so the device never sees delegation events or tool results.
This relay accepts WebSocket connections on port 8080, opens a session for each one, and forwards audio in both directions. Replace
is_signed_in
with your app's own check:
python
import asyncio
import json
import os
​
import websockets
from websockets.asyncio.server import serve
​
API_KEY = os.environ["MODEL_API_KEY"]
URL = "wss://api.meta.ai/v1/voice/realtime"
​
HANDSHAKE = {
"model": "muse-realtime-voice-1.0",
"authorization": {"access_token": API_KEY},
"session": {
"instructions": "You are a friendly assistant. Keep answers short.",
"audio": {
"input": {"format": {"type": "audio/pcm", "rate": 24000}},
"output": {"format": {"type": "audio/pcm", "rate": 24000}},
},
},
}
​
# Events a user's device may send. The relay drops everything else.
ALLOWED_FROM_DEVICE = {"input_audio_buffer.append", "response.cancel"}
​
​
def is_signed_in(request) -> bool:
"""Check the connecting user with your app's own sign-in."""
raise NotImplementedError
​
​
async def relay(device) -> None:
if not is_signed_in(device.request):
await device.close(1008, "Sign in first")
return
​
async with websockets.connect(URL, max_size=None) as session:
await session.send(json.dumps(HANDSHAKE))
​
async def device_to_session() -> None:
async for raw in device:
try:
event_type = json.loads(raw)["message"]["type"]
except (ValueError, KeyError, TypeError):
continue
if event_type in ALLOWED_FROM_DEVICE:
await session.send(raw)
​
async def session_to_device() -> None:
async for raw in session:
await device.send(raw)
​
tasks = [
asyncio.create_task(device_to_session()),
asyncio.create_task(session_to_device()),
]
# When either side disconnects, close both.
await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
for task in tasks:
task.cancel()
​
​
async def main() -> None:
async with serve(relay, "0.0.0.0", 8080, max_size=None):
await asyncio.get_running_loop().create_future()
​
​
asyncio.run(main())
The relay checks the event type in
message
, which is the type the server acts on.
On the device, capture microphone audio as 16-bit PCM at 24 kHz, send it in
input_audio_buffer.append
events, and play each
response.output_audio.delta
as it arrives, as the
quickstart
does. In a browser, an
AudioContext
created with a
sampleRate
of
24000
and an
AudioWorklet
can capture and play audio at that rate. Ask for the microphone with
echoCancellation
turned on, so the model doesn't hear its own voice through the user's speakers.
Configure the session
The handshake is the first JSON text frame you send. It sets everything for the session, and nothing in it can change once the session starts: open a new session to change a setting.
Field
What it sets
model
The model ID,
muse-realtime-voice-1.0
.
authorization.access_token
Your Model API key on its own, with no
Bearer
prefix: the same key you use for the Responses API.
session.instructions
Instructions for the conversation: persona, speaking style and your own policies. They're added to Meta's built-in instructions.
session.audio.input.format
,
session.audio.output.format
{"type": "audio/pcm", "rate": 24000}
: 16-bit PCM at 24 kHz, base64-encoded in events.
session.audio.output.voice
The voice the model speaks in, by its ID, such as
rain
. See
Choose a voice
. Leave it unset for the default voice,
jade
.
session.audio.input.turn_detection
How the model detects the end of a user's turn, and whether it replies on its own. See
Control turn-taking
.
session.max_output_tokens
A cap on the length of each reply.
session.delegation
Who handles delegated work:
{"type": "CLIENT"}
for
your agent
, or
{"type": "RESPONSES", ...}
for
a Muse model
. Leave it unset for a conversation without delegation, where the model can't look anything up.
session.delegation_instructions
What your backend can do. Left unset, the server writes it: from your tools with
server-side delegation
, or a general default with
client-side delegation
. See
Tell the model what to delegate
.
session.preseeded_history
Earlier turns to start from. See
Start from earlier turns
.
The server answers with
session.created
, which reports the settings in effect. Wait for it before you send audio.
Keep your key on the server
Anything that opens the WebSocket holds your key. If anyone other than you will talk to your app, connect through
a relay
on your server, built yourself or with a framework such as LiveKit or Pipecat, and never ship the key in a web page or mobile app.
Control turn-taking
Muse Realtime Voice takes turns with the user: it listens until the user's turn ends, then replies. You choose who decides when a turn ends, and when the model replies.
Let the model detect turns
With
native_vad
, the model detects the end of each turn from the audio:
json
{
"turn_detection"
: {
"create_response"
:
true
,
"vad_settings"
: {
"type"
:
"native_vad"
,
"endpointing_delay_ms"
:
600
}
}
}
endpointing_delay_ms
sets how long the model waits after the user goes quiet before it ends the turn. Use one of
200
,
400
,
600
,
800
or
1000
. A shorter delay makes replies snappier; a longer one keeps the model from cutting in when the user pauses mid-thought.
Use push-to-talk
With
manual_endpointing
, your app ends each turn, for example when the user releases a button. Send
input_audio_buffer.commit
to end the turn. With
create_response: true
, the model replies as soon as you commit:
json
{
"turn_detection"
: {
"create_response"
:
true
,
"vad_settings"
: {
"type"
:
"manual_endpointing"
}
}
}
json
{
"event_id"
:
"evt_commit_1"
,
"type"
:
"input_audio_buffer.commit"
,
"message"
: {
"type"
:
"input_audio_buffer.commit"
}
}
To hold the reply after a commit, set
create_response
to
false
and send
response.create
when you're ready.
Through a
relay
, also forward
input_audio_buffer.commit
from the device, and
response.create
if you hold replies.
Commit only with
manual_endpointing
. With
native_vad
, the model ends turns itself, and the server rejects
input_audio_buffer.commit
with an
error
event. Commit only when the user has spoken: a commit with no speech in the buffer can end the session with
1011
. Between turns, send silence rather than nothing, so the connection doesn't drop as
idle
.
Decide when the model replies
With automatic turn detection and
create_response: true
, the model replies as soon as a turn ends. Set it to
false
to hold the reply, for example to run your own checks or
add context
first. Then send
response.create
when you're ready:
json
{
"event_id"
:
"evt_response_1"
,
"type"
:
"response.create"
,
"message"
: {
"type"
:
"response.create"
}
}
Send
response.create
after the user's turn ends. To have the model speak again before the user does, for example to check in after a silence, add a
developer instruction
that says what to do, then send
response.create
.
Send
response.cancel
to stop a reply that's in progress. That reply ends with a
response.done
whose
status
is
cancelled
.
Handle interruptions
When the user starts talking during a reply, the server sends
input_audio_buffer.speech_started
and stops the reply. Stop playback, and drop any reply audio you've buffered or that arrives before the next
response.created
. The server trims the interrupted reply in the conversation itself, so you don't report how much of it the user heard.
Add context mid-conversation
Add a developer instruction when you want the model to say or do something now, such as greet the user by name or announce that an order shipped. Send it with
conversation.item.create
, then
response.create
:
json
{
"event_id"
:
"evt_dev_instruction_1"
,
"type"
:
"conversation.item.create"
,
"message"
: {
"type"
:
"conversation.item.create"
,
"item"
: {
"type"
:
"instruction"
,
"role"
:
"developer"
,
"content"
: [{
"type"
:
"input_text"
,
"text"
:
"Greet the user by name: Priya."
}]
}
}
}
The server confirms the instruction with
conversation.item.added
, then
conversation.item.done
. An item never splits a turn: one that arrives while someone is speaking lands right after that turn, and several items land in the order they arrived.
Delegate to your agent
With
{"type": "CLIENT"}
, the voice model hands requests to the agent you already run, and your app sends back the result as text. Your agent keeps its tools, policies and workflow. Choose it when you want control over how the conversation and your backend stay in step.
Tell the model what to delegate
The voice model decides which requests to hand over from
session.delegation_instructions
. Left unset with client-side delegation, the server fills in a general default that leans toward delegating. To have the model hand over the requests your agent can handle, and answer the rest itself, list what your agent can do.
Use this structure, with one line for each thing your backend can do:
markdown
## Delegated Backend Capabilities
​
The backend can use these tools:
-
`get_weather`
: Get the current weather for a city.
-
`lookup_order`
: Look up an order by its order number.
In the handshake, it's one string:
json
{
"instructions"
:
"You are a friendly assistant. Keep answers short."
,
"delegation_instructions"
:
"## Delegated Backend Capabilities\n\nThe backend can use these tools:\n- `get_weather`: Get the current weather for a city.\n- `lookup_order`: Look up an order by its order number."
}
With
a Muse model
(
RESPONSES
), you can leave it unset: the server writes it from your tools' names and descriptions, and adds web lookup when you list
web_search
. Set it yourself to replace that.
Hand over and answer
The voice model decides a request needs work and sends
conversation.delegation.created
while it tells the user it's on it:
json
{
"event_id"
:
"evt-1d73616f-f859-4234-87f3-524bc260002a"
,
"type"
:
"conversation.delegation.created"
,
"message"
: {
"type"
:
"conversation.delegation.created"
,
"delegation_id"
:
"dlg_6226c91f"
}
}
Your agent handles the user's request, and the conversation carries on in the meantime. To keep the voice model informed, add what your agent learns as
developer instructions
without
response.create
: the model stays quiet, and has them if the user asks how it's going. For a short spoken update, send an instruction that asks for one, then
response.create
.
Send the result as a
conversation.item.create
with the role
delegation_output
, the type
commentary
, the
delegation_id
you received, and one
input_text
part:
json
{
"event_id"
:
"evt_tool_result_1"
,
"type"
:
"conversation.item.create"
,
"message"
: {
"type"
:
"conversation.item.create"
,
"item"
: {
"type"
:
"commentary"
,
"role"
:
"delegation_output"
,
"delegation_id"
:
"dlg_6226c91f"
,
"content"
: [
{
"type"
:
"input_text"
,
"text"
:
"It is 54 degrees and light rain in Bellevue, Washington."
}
]
}
}
}
Send
response.create
. The model tells the user the result. You can send the result and
response.create
while the model is still telling the user it's on it: the reply with the result follows when it finishes.
Treat
delegation_id
as an opaque string: its format can change.
The user's words arrive as
conversation.item.input_audio_transcription.delta
events while they speak, so your app already has the request when
conversation.delegation.created
arrives. Join the deltas for the latest user turn and pass that text to your agent.
Delegate to a Muse model
No agent yet? With
{"type": "RESPONSES"}
, give a Muse model your tools, and it does the work through the
Responses API
while the voice model continues the conversation. Your app runs only the tools the Muse model calls. Choose it when you want a working voice agent with minimal setup. The voice model learns what the backend can do from your tools' descriptions, so describe each tool clearly, or
set
session.delegation_instructions
yourself.
json
{
"delegation"
: {
"type"
:
"RESPONSES"
,
"responses"
: {
"model"
:
"muse-spark-1.3"
,
"instructions"
:
"You help customers check the weather."
,
"reasoning"
: {
"effort"
:
"low"
},
"tools"
: [
{
"type"
:
"function"
,
"name"
:
"get_weather"
,
"description"
:
"Get the current weather for a city."
,
"parameters"
: {
"type"
:
"object"
,
"properties"
: {
"location"
: {
"type"
:
"string"
} },
"required"
: [
"location"
]
}
},
{
"type"
:
"web_search"
}
]
}
}
}
model
: the reasoning model that does the work. Set it: left unset, the server picks a default Muse model, and the default can change.
session.created
reports the model you set under
delegation.responses.model
. To trade some reasoning for speed and cost, set a faster model such as
Muse Ember
(
muse-ember-1.1
). The model runs on the key you connected with, since there's no separate key for delegation. That key needs access to the model, or the session fails to start.
instructions
: instructions for that model, separate from the voice model's
session.instructions
. Leave it unset for Meta's default, which keeps answers short and easy to speak.
reasoning.effort
:
low
,
medium
,
high
,
xhigh
or
max
.
tools
: function tools, which your app runs, and
web_search
, which the Muse model runs itself to answer from the web. See
Search grounding
. Other tool types, such as
computer
, aren't supported: they fail the handshake.
The Muse model sees the conversation so far, including
session.preseeded_history
and your developer instructions. Its calls bill to your key: tokens at the chosen model's
token prices
, and each
web_search
query at the
web search rate
.
When the model calls a tool, you get a
delegation.tool_call
with the tool's name and its arguments as a JSON string:
json
{
"event_id"
:
"evt-fc1"
,
"type"
:
"delegation.tool_call"
,
"message"
: {
"type"
:
"delegation.tool_call"
,
"delegation_id"
:
"dlg_6226c91f"
,
"call_id"
:
"call_q7Kx2"
,
"name"
:
"get_weather"
,
"arguments"
:
"{\"location\": \"Bellevue, WA\"}"
}
}
Run the tool and send its output with
delegation.item.create
, once per
call_id
. When a step has several calls, send the outputs in the order the calls arrived, even if your tools finish in a different order. Wrap the output as
{"type": "text", "value": ...}
, not a bare string. The output must be text: images aren't accepted. The server acknowledges each output with
delegation.item.created
. When every call in the step has its output, send
delegation.response.create
so the model can continue. The event needs no ID: the server finds the delegation from the outputs'
call_id
s.
json
{
"event_id"
:
"evt_tool_output_1"
,
"type"
:
"delegation.item.create"
,
"message"
: {
"type"
:
"delegation.item.create"
,
"item"
: {
"type"
:
"function_call_output"
,
"call_id"
:
"call_q7Kx2"
,
"output"
: {
"type"
:
"text"
,
"value"
:
"{\"temperature_f\": 54, \"conditions\": \"light rain\"}"
}
}
}
}
json
{
"event_id"
:
"evt_continue_1"
,
"type"
:
"delegation.response.create"
,
"message"
: {
"type"
:
"delegation.response.create"
}
}
The model can take many steps before it answers, calling your tools in each one. Each step ends with
delegation.response.done
. When the model called tools in the step, their
delegation.tool_call
events arrive first and
delegation.response.done
has no
output_text
: answer them and continue. Otherwise it carries the answer in
output_text
, which the voice model then speaks to the user. Its
status
is
completed
,
superseded
(a newer delegation took over),
cancelled
or
failed
. In this mode,
conversation.delegation.created
is informational, and the server rejects
delegation_output
items.
Start from earlier turns
Set
session.preseeded_history
in the handshake to carry on a conversation, for example after a reconnect or from a text chat. Each item has a
role
of
user
,
assistant
or
developer
, and its
text
:
json
{
"preseeded_history"
: [
{
"role"
:
"user"
,
"text"
:
"I'd like to change my delivery address."
},
{
"role"
:
"assistant"
,
"text"
:
"Sure. What's the new address?"
}
]
}
session.preseeded_history
is for turns from before the session, and the model doesn't act on a request in it: it can reply to one, but it can't
delegate
it.
Read the events
Every event, in both directions, is a JSON text frame with the same envelope: an
event_id
, the event
type
, and the event's fields in
message
, whose own
type
repeats the event type.
A typical turn with automatic turn detection produces these server events, in order:
Event
When it arrives
input_audio_buffer.speech_started
The user starts talking, including over a reply.
conversation.item.input_audio_transcription.delta
Repeatedly while the user talks: the partial transcript.
input_audio_buffer.speech_stopped
The user stops talking.
input_audio_buffer.committed
The turn has ended.
conversation.item.added
,
conversation.item.done
The user's message joins the conversation.
conversation.item.input_audio_transcription.completed
The user's final transcript. It can arrive after the reply has started.
response.created
The reply starts.
response.output_item.added
,
response.content_part.added
The reply's audio opens.
response.output_audio.delta
,
response.output_audio_transcript.delta
Repeatedly while the model speaks: base64 audio to play, and the text of what's being said.
response.output_audio_transcript.done
,
response.output_audio.done
The reply's full transcript, then the end of its audio.
response.content_part.done
,
response.output_item.done
The reply's audio closes.
response.done
The reply is finished, with a
status
of
completed
,
cancelled
,
incomplete
or
failed
.
Replies are audio, with a transcript; there's no text-only output.
safety_violation
arrives when Meta's safety checks block the user's input (
violation_type
of
PROMPT
) or a reply (
RESPONSE
).
Ignore event types you don't recognize, so your client keeps working when new events are added.
Stay within the limits
Limit
Value
Session length
60 minutes. The server then closes the socket with
1008
.
Idle time
Keep sending audio for the whole session, including silence when the user isn't talking. If your client sends nothing for about 2 minutes, the connection drops, without a close frame. The server's side can go quiet for up to 10 minutes.
Handshake
Send it within 30 seconds of connecting.
Audio input
Real time. Send audio as it's recorded: a session that receives audio much faster than real time, such as a whole recording at once, is closed.
session.instructions
16,384 tokens
session.delegation_instructions
4,096 tokens
session.preseeded_history
8,192 tokens, for all its text together
Text in one item
1,024 tokens, including a
delegation result
Tokens are counted with the voice model's tokenizer. In English, a token is about four characters.
An item over a limit is rejected with an
invalid_request_error
, and the session stays open. A handshake over a limit fails: you get an
invalid_request_error
naming the field, and the socket closes with
1008
.
A session has no resume token. To go past 60 minutes, open a new session and pass recent turns, or a summary, in
session.preseeded_history
.
Pricing
A session is billed for the whole time it's connected, from the handshake until the socket closes, including the time when nobody is speaking. Session time costs $0.02 per minute, metered per second. See
Pricing and rate limits
.
With
server-side delegation
, the Muse model's calls are billed separately, on the same key: tokens at the chosen model's
token prices
, and each
web_search
query at the
web search rate
. Close a session as soon as the conversation ends.
Handle errors
The server reports a rejected event or a server problem with an
error
event:
json
{
"event_id"
:
"evt-9f2c"
,
"type"
:
"error"
,
"message"
: {
"type"
:
"error"
,
"error"
: {
"type"
:
"invalid_request_error"
,
"message"
:
"human-readable message"
,
"event_id"
:
"evt_dev_instruction_1"
}
}
}
error.event_id
names the client event that caused the error, when there is one. A rejected event leaves the session open, and the events you send after it still run: a
response.create
sent after a rejected instruction replies without that instruction.
When the server ends a session, it closes the WebSocket with one of these codes. An invalid handshake also gets an
error
event before the close. For a key that's missing, isn't valid or can't use Muse Realtime Voice, that's an
invalid_request_error
whose
param
is
authorization.access_token
.
Code
Meaning
What to do
1000
The session ended normally.
Nothing.
1008
The handshake was invalid or late, the session reached 60 minutes, the client sent too much data at once, or the
session_id
was too long.
Fix the handshake, your audio pacing or the ID, or open a new session.
1011
A server error ended the session, or the server couldn't open it.
Retry with backoff.
1013
The session hit a rate limit. An
error
event with the type
rate_limit_error
and the code
rate_limit_exceeded
comes first.
Wait, then open a new session.
Tag a session for bug reports
To make a session easy to find when you report a problem, add an ID of your own to the URL as
session_id
:
text
wss://api.meta.ai/v1/voice/realtime?session_id=3f6c2a9e-8d41-4b7a-9c55-0e2f71d4a6b8
The service always logs this ID with the session, so include it in a bug report. Generate it in your app, such as a random UUID per session, and never put user data in it, such as a name, an email address or a phone number. It can be up to 256 characters: a longer ID closes the connection with
1008
before the handshake.
Migrate a realtime integration
If you already build on another realtime voice API, most of the event names are familiar. Keep your agent and tools, and change the voice layer:
Connect devices through your server.
The handshake carries your Model API key, so a browser or mobile app connects through
a relay
on your server, built yourself or with LiveKit or Pipecat, not directly.
Configure in the handshake.
Send your key, the model and every setting in the first frame. There's no
session.update
: settings are fixed for the session.
Wrap each event.
Put the event's fields in
message
, with its
type
, inside the envelope.
Hand tools to an agent.
The voice model doesn't call function tools itself. It delegates to
your agent
or
a Muse model
.
Let the server handle interruptions.
There's no
conversation.item.truncate
or
input_audio_buffer.clear
: the server trims an interrupted reply itself.
Expect audio replies.
Replies are audio with a transcript, not text.
Send audio and text only.
The model doesn't take image input.
Connect over WebSocket.
There's no WebRTC or SIP (phone) connection to Muse Realtime Voice. To reach your users' devices over WebRTC, use
LiveKit or Pipecat
.
Choose a voice
Pick the voice that fits your product, and set it in
session.audio.output.voice
in the handshake, using its ID from this table. The voice stays the same for the whole session. The language is the one each voice was designed for, with its accent. Left unset, the model speaks in
jade
. An ID that isn't in this table doesn't fail: the session speaks in
jade
, and
session.created
reports the voice it uses in
session.audio.output.voice
.
Voice
Language
Gender
Pitch and tone
album
English (US)
Feminine
Mid-range, pleasant
almanac
English (US)
Masculine
Mid-low, wise
amber
English (US)
Masculine
Nasal, warm
anchor
English (US)
Masculine
Deep, resolute
anthem
English (US)
Masculine
Alert, resonant
apricot
English (US)
Feminine
Mid-range, warm
aspen
English (US)
Masculine
High, nervous
autumn
English (US)
Masculine
Mid-range, warm
balloon
English (US)
Masculine
Mid-range, nasal
banner
English (US)
Masculine
Deep, resolute
barometer
English (US)
Masculine
Nasal, stoic
basalt
English (US)
Feminine
Nasal, scratchy
basket
English (US)
Masculine
Low, calm
bay
English (US)
Feminine
Mid-range, friendly
bell
English (US)
Feminine
Composed, bright
bicycle
English (US)
Masculine
Thin, calm
birch
English (US)
Masculine
Mid-range, earnest
blanket
English (US)
Feminine
Mid-range, gentle
blues
English (US)
Masculine
Mid-range, resonant
brass
English (US)
Masculine
Mid-range, professional
bronze
English (US)
Masculine
Deep, rich
brush
English (US)
Masculine
Mid-range, gentle
cabin
English (US)
Masculine
Mid-range, stoic
canoe
English (US)
Masculine
Mid-range, grainy
canyon
English (US)
Masculine
Deep, resonant
cape
English (US)
Masculine
Mid-low, exuberant
cello
English (US)
Feminine
High, throaty
ceramic
English (US)
Masculine
Mid-low, velvety
chess
English (US)
Feminine
Mid-range, dry
citrus
English (US)
Masculine
High, bright
clarinet
English (US)
Masculine
Mid-range, nasal
clay
English (US)
Feminine
Sympathetic, earthy
clef
English (US)
Masculine
Wry, wiry
cliff
English (US)
Masculine
Smooth, stoic
clock
English (US)
Masculine
Thin, stoic
coast
English (US)
Masculine
Mid-range, casual
coat
English (US)
Masculine
Mid-range, sympathetic
cobalt
English (US)
Feminine
Bright, brassy
coffee
English (US)
Masculine
Mid-low, rich
concerto
English (US)
Masculine
Mid-range, rich
copper
English (US)
Masculine
Velvety, warm
crimson
English (US)
Feminine
Mid-range, intense
crown
English (US)
Masculine
Tender, husky
cup
English (US)
Masculine
Deep, warm
cymbal
English (US)
Feminine
Dark, professional
dawn
English (US)
Masculine
High, encouraging
daylight
English (US)
Masculine
Very deep, bright
denim
English (US)
Masculine
Very deep, leathery
desert
English (US)
Masculine
Grainy, gentle
diamond
English (US)
Masculine
Composed, monotone
dome
English (US)
Masculine
Deep, clear
drum
English (US)
Masculine
Deep, tender
dusk
English (US)
Feminine
Low, dark
easel
English (US)
Feminine
Composed, smooth
emerald
English (US)
Masculine
Earnest, sandy
evergreen
English (US)
Masculine
Mid-range, soothing
felt
English (US)
Masculine
Low, tender
fern
English (US)
Masculine
Velvety, cheerful
fireplace
English (US)
Masculine
Mid-low, smoky
flagpole
English (US)
Masculine
High, stoic
flare
English (US)
Feminine
Mid-range, clear
flint
English (US)
Masculine
Flinty, rough
flute
English (US)
Masculine
Earnest, nasal
forest
English (US)
Masculine
Smooth, wise
fort
English (US)
Masculine
Very deep, resolute
fountain
English (US)
Feminine
Mid-range, friendly
frost
English (US)
Masculine
Resolute, crisp
garden
English (US)
Masculine
Mid-range, gentle
gate
English (US)
Feminine
Mid-range, confident
glider
English (US)
Masculine
Authoritative, clear
gold
English (US)
Masculine
Mid-range, confident
groove
English (US)
Masculine
Mid-range, nasal
grove
English (US)
Masculine
Smooth, smoky
guitar
English (US)
Feminine
Sympathetic, wiry
hammock
English (US)
Masculine
Clear, calm
harp
English (US)
Feminine
Deep, resonant
haven
English (US)
Masculine
Airy, comforting
haze
English (US)
Masculine
Full, airy
hazel
English (US)
Masculine
Low, warm
hearth
English (US)
Masculine
Mid-range, smoky
heather
English (US)
Masculine
Deep, husky
hill
English (US)
Feminine
High, wise
holly
English (US)
Masculine
Deep, wry
honeycomb
English (US)
Masculine
Bright, rich
ink
English (US)
Feminine
Low, professional
iris
English (US)
Feminine
Composed, buzzy
iron
English (US)
Masculine
Deep, serious
island
English (US)
Feminine
Mid-range, curious
ivy
English (US)
Masculine
Mid-low, wry
jade
English (US)
Feminine
Rounded, smooth
jazz
English (US)
Masculine
Deep, nasal
kettle
English (US)
Masculine
Mid-range, warm
ladder
English (US)
Masculine
Mid-range, clear
lake
English (US)
Masculine
Mid-range, soothing
landmark
English (US)
Masculine
Deep, wry
lantern
English (US)
Feminine
Mid-range, earnest
laurel
English (US)
Masculine
Rich, honeyed
leaf
English (US)
Feminine
Earnest, wiry
leather
English (US)
Masculine
Deep, smooth
legend
English (US)
Masculine
Rich, warm
letter
English (US)
Feminine
Sincere, husky
linden
English (US)
Masculine
Low, calm
linen
English (US)
Masculine
Deep, dry
lyric
English (US)
Feminine
Low, full
mandolin
English (US)
Masculine
High, velvety
marina
English (US)
Feminine
Airy, friendly
medal
English (US)
Feminine
Eager, excited
medley
English (US)
Masculine
Mid-range, bright
melody
English (US)
Masculine
Deep, cheerful
meridian
English (US)
Masculine
Deep, composed
merino
English (US)
Feminine
Mid-range, tender
midnight
English (US)
Masculine
Deep, dark
molecule
English (US)
Feminine
Mid-range, curious
moon
English (US)
Masculine
Deep, dark
moss
English (US)
Masculine
Mid-range, soothing
mountain
English (US)
Masculine
Mid-range, delighted
mural
English (US)
Feminine
Mid-range, rounded
nebula
English (US)
Masculine
Mid-range, airy
nickel
English (US)
Feminine
Resolute, brassy
nocturne
English (US)
Masculine
Deep, gentle
north
English (US)
Feminine
Low, cheerful
oak
English (US)
Masculine
Booming, rounded
oasis
English (US)
Masculine
Rich, gentle
ocean
English (US)
Masculine
Mid-range, full
olive
English (US)
Masculine
Very deep, woody
opal
English (US)
Feminine
Bright, rounded
orbit
English (US)
Masculine
Low, dark
orchid
English (US)
Masculine
Mid-range, thin
palette
English (US)
Feminine
Low, smooth
peak
English (US)
Masculine
Gravelly, stoic
pearl
English (US)
Masculine
Deep, smooth
pen
English (US)
Masculine
Rounded, professional
pendulum
English (US)
Masculine
Low, calm
piano
English (US)
Masculine
High, smoky
pillar
English (US)
Feminine
Mid-range, airy
planet
English (US)
Masculine
Mid-range, cheerful
plateau
English (US)
Feminine
Mid-range, pleasant
poppy
English (US)
Feminine
Mid-range, warm
prairie
English (US)
Masculine
Rich, open
puzzle
English (US)
Feminine
Wry, grainy
quartz
English (US)
Masculine
Deep, grainy
rain
English (US)
Feminine
Mid-range, light
rapids
English (US)
Feminine
Mid-range, energetic
reef
English (US)
Masculine
Deep, smooth
rhythm
English (US)
Masculine
Resonant, theatrical
ridge
English (US)
Masculine
Low, wise
river
English (US)
Feminine
Low, soothing
rowan
English (US)
Masculine
Velvety, airy
ruler
English (US)
Masculine
Mid-range, clear
sail
English (US)
Masculine
Mid-low, smoky
sand
English (US)
Masculine
Full, gritty
sapphire
English (US)
Feminine
Gravelly, raspy
satellite
English (US)
Masculine
Warm, rich
saxophone
English (US)
Feminine
Deep, smoky
sienna
English (US)
Feminine
Bright, earthy
silk
English (US)
Masculine
High, velvety
silver
English (US)
Masculine
Resonant, professional
skyline
English (US)
Feminine
Dark, smoky
snow
English (US)
Feminine
Mid-high, light
solstice
English (US)
Masculine
Low, calm
sonata
English (US)
Masculine
Rich, soothing
spire
English (US)
Feminine
Mid-low, resolute
stamp
English (US)
Masculine
Mid-range, clear
star
English (US)
Masculine
Bright, fascinated
station
English (US)
Masculine
Very deep, announcer
statue
English (US)
Masculine
Deep, stoic
steel
English (US)
Masculine
Clear, steely
stone
English (US)
Masculine
Resolute, dense
summer
English (US)
Masculine
Low, cheerful
sun
English (US)
Masculine
Cheerful, sunny
tambourine
English (US)
Feminine
Mid-range, bright
teal
English (US)
Feminine
Mid-range, bright
tent
English (US)
Masculine
Clear, warm
terrace
English (US)
Masculine
Smooth, resonant
thistle
English (US)
Masculine
Mid-range, gravelly
thunder
English (US)
Feminine
Mid-range, light
tide
English (US)
Masculine
Rich, soothing
timber
English (US)
Masculine
Resolute, weathered
tower
English (US)
Masculine
Low, stoic
trail
English (US)
Masculine
Low, rich
truck
English (US)
Masculine
Deep, gravelly
tuba
English (US)
Masculine
Nasal, playful
tugboat
English (US)
Masculine
Deep, gravelly
tulip
English (US)
Feminine
Clear, warm
turbine
English (US)
Masculine
Deep, raspy
tweed
English (US)
Masculine
Deep, tender
valley
English (US)
Masculine
Very deep, composed
velvet
English (US)
Masculine
Calm, plush
vinyl
English (US)
Masculine
High, smoky
violin
English (US)
Masculine
Mid-range, clear
wagon
English (US)
Masculine
Earnest, husky
walnut
English (US)
Masculine
Deep, professional
waltz
English (US)
Feminine
Mid-range, smooth
wave
English (US)
Feminine
High, composed
whistle
English (US)
Masculine
Brisk, bright
wind
English (US)
Masculine
Mid-range, light
winter
English (US)
Masculine
Sympathetic, crisp
wool
English (US)
Masculine
Earnest, plush
zenith
English (US)
Feminine
Mid-range, convincing
bonfire
Chinese (China)
Masculine
Gentle, gravelly
chamomile
Chinese (China)
Feminine
Low, gentle
facet
Chinese (China)
Feminine
Mid-low, composed
lounge
Chinese (China)
Masculine
Rounded, relaxed
seashore
Chinese (China)
Feminine
Mid-range, friendly
summit
Chinese (China)
Masculine
Deep, calm
sunrise
Chinese (China)
Masculine
Mid-range, friendly
cedar
French (France)
Masculine
Gentle, warm
cove
French (France)
Feminine
Deep, reassuring
flannel
French (France)
Feminine
Gentle, husky
redwood
French (France)
Masculine
Deep, calm
slate
French (France)
Masculine
Mid-low, businesslike
snowfall
French (France)
Feminine
Mid-low, composed
bedrock
German (Germany)
Masculine
Deep, calm
canary
German (Germany)
Feminine
High, friendly
canopy
German (Germany)
Feminine
Deep, reassuring
comet
German (Germany)
Masculine
Mid-range, friendly
granite
German (Germany)
Masculine
Mid-low, businesslike
patio
German (Germany)
Feminine
Mid-range, relaxed
prism
German (Germany)
Feminine
Mid-low, composed
sage
German (Germany)
Feminine
Gentle, husky
spruce
German (Germany)
Masculine
Gentle, warm
atlas
Hindi (India)
Masculine
Mid-low, businesslike
flash
Hindi (India)
Masculine
Mid-range, bright
glacier
Hindi (India)
Masculine
Deep, calm
lakeshore
Hindi (India)
Masculine
Rounded, friendly
lighthouse
Hindi (India)
Feminine
Deep, reassuring
nimbus
Hindi (India)
Feminine
Low, gentle
rainfall
Hindi (India)
Feminine
Mid-range, friendly
ripple
Hindi (India)
Feminine
Mid-low, composed
sequoia
Hindi (India)
Masculine
Gentle, gravelly
starlight
Hindi (India)
Feminine
High, friendly
boulder
Italian (Italy)
Masculine
Mid-low, composed
moonlight
Italian (Italy)
Feminine
Mid-low, composed
andes
Japanese (Japan)
Masculine
Low, resonant
cinder
Japanese (Japan)
Masculine
Low, gravelly
hawk
Japanese (Japan)
Masculine
Low, cool
lamp
Japanese (Japan)
Feminine
Mid-range, bright
magnolia
Japanese (Japan)
Feminine
Mid-low, gentle
orchard
Japanese (Japan)
Feminine
Mid-high, airy
pier
Japanese (Japan)
Masculine
Mid-low, gravelly
podium
Japanese (Japan)
Masculine
Mid-range, announcer
robin
Japanese (Japan)
Masculine
Mid-high, bright
spring
Japanese (Japan)
Feminine
Mid-range, nurturing
swan
Japanese (Japan)
Masculine
Mid-range, gentle
bison
Korean (South Korea)
Masculine
Deep, composed
cocoon
Korean (South Korea)
Feminine
Deep, reassuring
crystal
Korean (South Korea)
Feminine
Mid-low, composed
graphite
Korean (South Korea)
Masculine
Mid-low, businesslike
hillside
Korean (South Korea)
Masculine
Rounded, relaxed
kite
Korean (South Korea)
Feminine
High, friendly
lakeside
Korean (South Korea)
Feminine
Mid-range, relaxed
maple
Korean (South Korea)
Masculine
Calm, gravelly
plume
Korean (South Korea)
Feminine
Gentle, husky
skateboard
Korean (South Korea)
Masculine
Mid-range, friendly
bolt
Malay (Malaysia)
Masculine
Mid-range, friendly
chrome
Malay (Malaysia)
Masculine
Mid-low, businesslike
cobblestone
Malay (Malaysia)
Masculine
Gentle, gravelly
cottage
Malay (Malaysia)
Masculine
Rounded, relaxed
sunlight
Malay (Malaysia)
Feminine
Mid-range, friendly
alloy
Portuguese (Brazil)
Masculine
Mid-low, businesslike
aquamarine
Portuguese (Brazil)
Feminine
Mid-low, composed
bluebird
Portuguese (Brazil)
Feminine
High, friendly
breeze
Portuguese (Brazil)
Feminine
Gentle, husky
countryside
Portuguese (Brazil)
Masculine
Mid-range, relaxed
courtyard
Portuguese (Brazil)
Feminine
Rounded, relaxed
elm
Portuguese (Brazil)
Masculine
Gentle, gravelly
sandstone
Portuguese (Brazil)
Feminine
Grainy, relaxed
scooter
Portuguese (Brazil)
Masculine
Mid-range, friendly
clover
Portuguese (Portugal)
Feminine
Gentle, husky
fieldstone
Portuguese (Portugal)
Masculine
Gentle, gravelly
firework
Portuguese (Portugal)
Masculine
Mid-range, friendly
fjord
Portuguese (Portugal)
Masculine
Deep, calm
marble
Portuguese (Portugal)
Masculine
Mid-low, businesslike
mint
Portuguese (Portugal)
Feminine
Mid-low, composed
riverbank
Portuguese (Portugal)
Masculine
Rounded, friendly
tangerine
Portuguese (Portugal)
Feminine
High, friendly
woodland
Portuguese (Portugal)
Feminine
Deep, reassuring
dove
Spanish (Mexico)
Feminine
Gentle, husky
monument
Spanish (Mexico)
Masculine
Deep, calm
quill
Spanish (Mexico)
Masculine
Mid-low, businesslike
skylark
Spanish (Mexico)
Feminine
High, friendly
cirrus
Spanish (Spain)
Feminine
Mid-low, composed
cornerstone
Spanish (Spain)
Masculine
Mid-low, businesslike
gravel
Spanish (Spain)
Masculine
Gentle, warm
juniper
Spanish (Spain)
Feminine
Gentle, husky
rocket
Spanish (Spain)
Masculine
Mid-range, friendly
seaside
Spanish (Spain)
Masculine
Rounded, relaxed
shelter
Spanish (Spain)
Feminine
Deep, reassuring
sunshine
Spanish (Spain)
Feminine
High, relaxed
Next steps
You have a voice conversation running. Now add one thing: the agent you already run, through
client-side delegation
; a Muse model with your tools, through
server-side delegation
; or
a relay
, built yourself or with LiveKit or Pipecat, so other people can talk to it. If you only need speech as text, such as live captions, dictation or transcribing a recording, use
Muse Voice Transcribe
. Use Muse Realtime Voice when your app speaks back.
On this page
