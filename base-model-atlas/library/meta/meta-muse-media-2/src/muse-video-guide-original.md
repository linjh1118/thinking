# muse-video-guide · 官方原文

来源：https://dev.meta.ai/docs/skills/muse-video-2-guide.md

# Video Generation Prompting: Best Practices

A practical guide to writing prompts for AI video generation, organized by mode. Each section lists
what to do in common situations.

## 1. General principles (all modes)

**Referring to media**

- Reference each input by its tag (`@Image1`, `@Video1`, `@Audio1`, …) and **say what it is for**:
  "the man from @Image1", "the voice of @Audio1", "the camera move of @Video1". The model works out
  each reference's role from these words.
- Tags count from 1, in the order you attach each type of media, and are case-sensitive. Only use
  tags for media you actually attached.

**Describe only what should be seen and heard**

- Describe what is on screen and audible in this clip. Production notes such as "add a title card
  later", "narration goes here" or "trim this part" get rendered into the video.
- Prefer positive phrasing. Describe what you want rather than what you don't ("in a blue suit"
  rather than "not in her scrubs"). Naming an unwanted item can make it appear.

**Sound**

- Characters may speak even when the prompt contains no dialogue. If you want no speech, say
  "no speech".
- If you want no music, say "no music". It is still sometimes ignored, so when silence matters,
  replace the audio track in post-production.
- Only add these constraints when you actually want them. Don't fill a prompt with restrictions
  you don't need.

**On-screen text**

- The model can render readable text, from a text-only prompt or from a reference image that
  already carries the correct lettering. In both cases, **write the exact words in the prompt**.
  A request for "a menu" or "a page of chemistry notes" leaves the wording open, and the model fills
  it with invented words or smudged marks.
- Quote every required word, including headings, prices, numbers and labels. Say which surface each
  block of text is on, and give the reading order and any line breaks that matter.
- With a reference image, check its lettering first, name it by its tag, and repeat the exact words
  in the prompt. Say that the lettering stays unchanged through camera moves and tilts, and when it
  is covered and comes back into view.
- Keep the text large enough to read at the output resolution, without changing the action you asked
  for. Name the surfaces that should stay blank if you want no other writing.
- Check the words in the result, and that they hold through motion. Exact wording is a strong start,
  not a guarantee of correct spelling in every frame. If errors remain, use a reference image with
  verified lettering, or overlay the text in editing.
- Example: `The sign reads exactly "TODAY'S SPECIAL: TOMATO SOUP $8". All lettering is already
  printed before the shot begins and remains unchanged as the camera tilts down and back up.` With a
  reference image, add in front: `Use @Image1 for the sign's layout and existing lettering.`

**Clip length**

- About 10 seconds is the sweet spot for quality and prompt-following.
- Longer single takes have no seams and look fine for **one continuous action with few beats**,
  but they follow a detailed script less closely: they drop shots, add cuts and reorder events.
- Split into \~10-second clips when the scene has many beats to hit, or when you might want to
  regenerate part of it.

**Takes**

- Results vary from one generation to the next, so don't conclude that a prompt works or fails
  from a single take when you are tuning it.
- Extra takes are a quality-for-cost trade, not a default: each one costs a full generation. They
  pay off most for motion reference (Section 6) and for repairing the end of a long clip
  (Section 9).

**Preparing input videos**

These tips apply whenever you send a video: a reference video (`reference_videos`: an edit, a motion
reference, a previs) or the clip an extension continues (`previous_video`). The API doesn't convert
them: a video that breaks its input rules is refused, and how you convert it decides which frames
and audio the model gets. You can prepare a video any other way the API accepts. Prepare it once,
then send the file as it is.

- **Rotation:** apply phone rotation to the picture itself rather than dropping the rotation flag,
  or the clip plays sideways.
- **Size:** compare the API's input sizes with the shape the picture is shown at: after rotation,
  and for video with non-square pixels (such as HDV or DVD), its display shape rather than its pixel
  dimensions. If it is close to one of them (within about 5%), scale it to cover that size and
  center-crop the rest. If it matches none, ask the user, or decide from the content, whether to crop
  or pad with black, since each changes how the video looks.
- **Audio:** start it at the first video frame (cut any audio before it, or add silence first if it
  starts later). Use stereo: copy mono to both channels at full level, and mix other layouts down to
  stereo. If the track ends a few milliseconds before the picture (common after an AAC encode),
  fill the gap with its last few milliseconds played backwards rather than with silence: silence at
  the end of an extension's previous video may carry into the new footage.
- **Encode once** at the final size. Each extra resize or audio re-encode loses detail.

***

## 2. Text to video

- **One idea per clip.** Keep each clip to a clear action or a short sequence of beats. Put long
  scripts across several clips (see Section 9).
- **Keep the user's own wording.** When you prompt for someone else, send their prompt as written
  rather than heavily rewriting it. Over-rewriting tends to make results worse.
- **Long clips (about 20 seconds or more) can add a jump cut.** If you need one unbroken shot, ask
  for "one continuous shot, no cuts", and check the result.
- **Dialogue:** put spoken lines in quotes and say who speaks them. Each line should appear exactly
  once in the prompt.
- **Darkness and silhouettes:** the model tends to add fill light. To lock a dark or high-contrast
  look, make a keyframe with an image model and use it as a reference (Section 3).
- **Props and continuity in action scenes:** objects can vanish from hands, and damage can reset
  after a cut. Name every prop a character is holding, state what has changed at the start of each
  shot, and split fights or chases into short shots.
- **Camera:** ask for camera behavior that fits the action. A "static camera" on a fast sprint
  rarely works. Big motion and fast camera moves cost fine detail.

***

## 3. Reference to video (images)

**Character and product sheets**

Use a multi-angle character sheet rather than a single photo. Sheets also work better for props,
where single photos lose graphics, engravings and back details first.

| Reference                              | Useful views                                                                                                              |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Character                              | Front, side and back; a three-quarter view can also help. Add a face close-up when it matters and is clear in the source. |
| Facial acting in close-up              | Expression close-ups of the same character.                                                                               |
| Product or detailed prop               | Front, side, back and top, plus close-ups of graphics, engravings, patterns or materials that matter.                     |
| Animal, creature or stylized character | Consistent views showing the intended anatomy, markings and art style.                                                    |

Keep important features large enough to inspect, and add views for the information they supply.
Each subject's appearance should agree across its views, frames and text. Images tend to outweigh
contradictory text, and a conflicting keyframe can override a sheet; repair the images first.

**Naming subjects**

- At each subject's first mention, write "Name from @ImageN" (e.g. "Maya from @Image1"), then use
  the name normally. A short "References" list can identify the images and their roles.
- Prefer named subjects to bare tags used as nouns ("@Image1 pours tea").
- For non-human characters (mascots, creatures), give an explicit size ("a 3.5-foot living
  character"). Avoid words like "plush", "toy" or "small" unless you mean them.

**How many references**

Count uploaded images separately from identities: a four-panel sheet is one image and can show
four views of one person, while a crowd photo is one image but contains many identities.

| Situation                    | Planning guidance                                                                                                                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fine details matter          | Aim for about 10 or fewer references of distinct subjects when the shot allows. Name must-keep accessories, graphics and objects.                                                                  |
| A group has 3 or more people | Check each person's details even when everyone is present. Above about 12 people, faces and accessories are more likely to change; around 15 or more, also check for missing or duplicated people. |
| The image limit is near      | Character sheets and keyframes all count toward the 20-image limit.                                                                                                                                |

The count guidance is not a fidelity guarantee or a maximum cast size. Objects, animals and places
do not add human identities.

- For larger casts, use checked keyframes with explicit positions and actions. For a slow pan,
  crop overlapping frames from one checked wide scene image.
- Keep requested whole-group shots. Splitting a crowd into smaller shots is not a reliable
  identity fix; repair keyframes or consider another take.
- Check identity and fine details separately throughout the clip: faces and outfits versus
  accessories, graphics and object counts. Fast motion can lose details even when identity holds.
  For animals and stylized subjects, also check markings and distinctive anatomy.

**Keeping or changing a style**

- A sheet carries the subject's art style. A 2D or animated character can retain that style in a
  photoreal setting.
- For a cast with mixed styles, keeping each subject's own style is a more reliable starting
  point than asking for one shared style or restyling only one character. Check identity after a
  restyle.

**Keyframes (opening, closing and intermediate)**

Assign each keyframe a role and describe the motion between frames. When using character sheets,
build the keyframes from the same source images.

- **Opening:** a single product, character or scene photo can supply the first frame. Say that
  the clip opens directly on it, then describe the action and camera movement.
- **Closing:** identify the last frame of the clip and how the action reaches it. Check for an
  unwanted cut into the ending.
- **Intermediate:** assign a target time to each in-between state. For a continuous progression,
  keep the subject, camera, lighting and setting consistent while changing the intended state.
- **Shot openings:** for a sequence with cuts, assign a frame to each shot, e.g.
  `Shot 2 opens on @Image4.` Put it beside that shot's framing and cut instructions. The last
  shot's opening frame sets its start; describe the ending in that shot's text.

Illustrative start/middle/end prompt:

```text
10-second continuous shot, fixed camera. Open on @Image1 with the vessel
empty. Liquid flows steadily, reaching the half-full state in @Image2
around 5 seconds and ending on @Image3 with the vessel full. Keep the
vessel and background consistent. No cuts, speech or music.
```

Prompted states and times are guidance, not exact constraints; this example is not a verified
recipe. Inspect the target moments and transitions. Use controlled animation or editing when
exact states and timing are required.

**Combining places, images and reference videos**

- Assign a place image as the setting for its intended shots, e.g.
  `The whole scene takes place in @Image4`. Otherwise it can appear as a poster or screen.
- Give each reference video its own shot and role, e.g.
  `Shot 2 recreates the setting, framing and camera move of @Video2`. Check that people in the
  source video have not replaced the requested cast.
- Avoid competing location instructions from place images and videos. Bind voice references to
  speakers and scripted lines as described in Section 4.

**Composition and blocking images**

- A rough layout image can set positions and sizes. Call it "a layout" in the prompt and ask for
  photorealism, repeatedly.
- Avoid words like "Blender", "render", "mannequin" or "placeholder": they make mannequin-like
  characters appear.
- For the best character accuracy, first turn the layout into a photoreal image with an image
  model, then use that.
- Don't place gray-background character sheets next to a layout image. It weakens identity.

***

## 4. Audio references (voice, dialogue, songs)

**Bind each voice to its speaker**

- Name the speaker, voice reference and exact line together, for example:
  `Maya from @Image1 speaks with the voice of @Audio1 and says, "Welcome back."`
- Without scripted words, the model may repeat the voice sample's words. Check the speaker,
  line, timing and voice separately; correct words and lip sync do not establish voice likeness.

**Copying audio and lip sync**

To request a faithful copy of an attached soundtrack, choose one of these templates and put the
sentence on its own final line in your prompt. Replace `{source}` with `@AudioN` or `@VideoN`, where
`N` is the attached source's number within that media type, starting at 1. A video source must have
audio.

```text
Copy the audio from {source} exactly without any changes.
Copy the audio from {source} as is.
Keep the audio from {source} unchanged.
Preserve the audio from {source} unchanged.
Keep {source}'s original audio unchanged.
Preserve {source}'s original audio unchanged.
Use {source} as the unaltered soundtrack.
Use {source} as the unchanged soundtrack.
```

- Choose one soundtrack to copy. Audio copying applies to new clips and edits, not extensions.
- **Audio format & highest fidelity:** prefer uncompressed WAV (e.g. 48 kHz, 16- or 24-bit PCM)
  when available to avoid extra compression artifacts and MP3 start-of-file padding (if your
  original is already MP3, use it directly—converting to WAV won't restore lost quality). Even when
  using an audio-copy line, best practice is still to remux the original WAV (or source video's
  original audio track) back onto the generated video in post: the audio-copy line keeps lip sync
  and timing locked to the source, while remuxing preserves the original soundtrack at full quality.
- For songs or dialogue, listing the lines or lyrics with timestamps (e.g. "0.0–2.4 s: …") before
  the final audio-copy line is optional when copying audio directly, but helps assign speakers and
  visual beats in multi-speaker or multi-shot scenes (and still helps lip sync when not copying
  audio).

**Voice cloning**

- Let the audio reference carry the voice. **Skip voice adjectives** like "deep baritone" or
  "bright tenor": the model follows the adjectives instead of the reference.
- Voice reference clips of about **10–12 seconds** work best. Very short and very long clips match
  less well.

**Two speakers**

- Speakers of clearly different voices usually work in one generation.
- Similar voices (e.g. same gender) tend to blend toward one speaker. For the best match:
  - generate **one speaker per clip**, each with only that speaker's voice reference, then join the
    clips; or
  - if you must do it in one generation, try swapping the order of the two voice references while
    keeping the prompt's tags accurate.

**Off-screen speech**

- If a source video has off-screen speech or voiceover, the model may lip-sync it onto an on-screen
  character. Silence those moments in the input, ask for a closed mouth during them, and restore
  the original audio afterwards.

***

## 5. Video editing (video as source)

**Say the edit plainly**

- Plain edit instructions work ("make the jacket red", "replace the dog with a cat").
- Don't stack preservation demands such as "preserve 100%, ONLY change X": they can return an
  unchanged copy. If an edit comes back unchanged, drop that wording first, then try describing the
  target scene.

**Restyle vs. continue**

- A source video plus a reference image is sometimes read as "continue this clip". For an edit, say
  explicitly: "restyle @Video1, do not continue it".

**Audio**

- To keep the soundtrack during a visual-only edit, use the audio-copy instruction in Section 4
  with the source video's tag (only when the edit should leave the audio completely unchanged—not
  for edits that add/change sound or swap sound-making subjects). For highest audio fidelity, best
  practice is still to remux the original audio track back onto the result in post.

**Character swaps and hard edits**

A swap or an edit usually works in one request, so try that first. When it doesn't, a complex edit
(multiple subjects, tricky spatial changes) on a short shot may come out wrong, or a swap may come
out blended when the reference image and the video look very different. Think of a sharp studio
portrait swapped into grainy, low-resolution meme footage, or a phone selfie swapped into a dance
video shot under stage lights. The new person keeps the photo's sharpness, light and color and looks
pasted onto the footage. Image models handle hard edits better than video models, so when you see
that, let an image model make the hard part from **one frame** of the shot, and let the video model
animate it:

1. Pick a typical frame of the shot where the scene and the subjects you change are clear. It can be
   the first frame or another key frame.
2. Give an image model that frame, and ask for an image in the frame's light, color, sharpness,
   depth of field and camera distance:
   - **Complex edit:** the frame itself, with the edit made.
   - **Swap:** the same person as in the reference (give it the reference too), keeping the face,
     hair and anything else the instruction asks to keep.
3. Attach the result as an image reference together with the source video. For a swap, send the new
   reference in one of two ways:
   - **One request with both references:** say what each is for. For example, the original photo
     shows who the person is, and the new one shows how they should look in this footage. Without
     that, the model may mix the two.
   - **Two requests:** one with the original reference (your one-shot result) and one with the new
     reference. Keep the better result, judged by eye or by a judge model.

**Subtitles and very short shots**

- Remove burned-in subtitles through the prompt rather than blurring them out beforehand. Blur
  leaves visible patches.
- If you pad a very short shot to fit a minimum length, stop just **before** the next cut. Even one
  frame of the next shot can trigger an extra cut.

***

## 6. Motion reference (e.g. dance covers)

*The person in an image performs the motion from a video.*

- **Generate several takes and keep the best.** This is the most reliable way to improve motion
  accuracy. Up to about 4 takes gives most of the gain. Each take costs a full generation.
- **Keep the prompt short.** How you phrase the request ("make me do that dance…" vs. "make her
  perform the dance…") made no measurable difference. Put the effort into takes, not wording.
- Still name each reference's role ("the dance from @Video1", "the person from @Image1").
- **Prepare the driving video so the whole body stays in frame:** fit it to the nearest supported
  aspect ratio by padding rather than cropping, even when it is close to a supported shape. Otherwise
  prepare it as in Section 1 (Preparing input videos).
- Clear, well-framed driving videos transfer much better than difficult or unusual footage. Set
  expectations accordingly.

***

## 7. 3D previs (blockout) to video

*A rough 3D animation (`@Video1`) sets the camera, where everyone is, and the timing. The prompt
and reference images set how it looks and sounds.*

**Pick the previs style by what the video must copy**

| Previs style                                           | Use it when                                                                                                        | Example                                                                               |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Camera only: the set, no figures                       | Only the camera path and framing matter                                                                            | A drone glides over a village to the church door                                      |
| Simple shapes (boxes, capsules), one color per subject | You care about the camera, where subjects stand and move, and the timing more than exact poses                     | Two capsules walk toward each other as the camera pushes in; boxes as cars in a chase |
| Posed mannequins or rigged figures                     | The body movement itself matters: fights, dance, stunts, gestures, handling props. Keep fast moves in short shots. | A sword fight blocked move by move; a dance routine                                   |

**Length and cuts**

- **Keep each previs to about 10 seconds or less.** The model follows the previs closely at first,
  then drifts the longer the clip runs, with or without cuts. Timing slips first.
- **Make longer sequences as pieces of about 10 seconds or less, each ending on a cut.** Generate
  each piece with the same references and join them. Unlike text-only clips (Section 9), previs is
  worth splitting. Don't split in the middle of a continuous shot: the join shows a jump.
- Anything that must look the same in every piece needs a reference image; otherwise each piece
  redesigns it. Sound restarts at every join, so generate with "no music" and add music to the
  joined edit.
- **Hold each shot for about 3 seconds or more.** Very quick cuts, especially early in the clip, are
  often skipped.

**The prompt**

- Say what `@Video1` is for: "the camera, positions and timing of @Video1", or just "the camera move
  and timing of @Video1" when the figures are rough.
- Say what each figure or shape becomes: "the red capsule is Maya from @Image1", "the gray boxes
  are parked cars". Keep one name per shape, and give each character its own color, even when the
  figures are mannequins.
- Spend the words on what the previs can't show: looks, expressions, dialogue and sound. There is
  no need to narrate the camera move or timings; the previs carries them.
- Describe the action as the previs shows it. When the two disagree, the model often follows the
  prompt instead of the previs.
- Shapes don't show which way they face. Mark the front (a nose or an arrow) or say it in the prompt
  ("drives toward the camera").
- Prepare the previs as in Section 1 (Preparing input videos), and set the duration to its length,
  rounded to whole seconds.

***

## 8. Extending a video

*Continuing an existing clip from where it ends.*

- **Pass character references on every clip,** including characters already on screen. Without
  them, faces, outfits and voices can drift within a few clips.
- **Plan the whole scene before the first clip,** or review each clip before extending. The first
  clip doesn't know what comes next: if scene 2 is "he eats his food", scene 1 needs food on the
  table.
- **Keep the aspect ratio fixed** across a chain.
- **Send all of the previous video,** prepared as in Section 1 (Preparing input videos). Shorten it
  only when it is longer than the API allows; then keep its end.
- **Prefer fewer, longer extensions.** Every handoff slightly dulls the audio's high frequencies
  and shifts the color, and this builds up over a long chain.
- **Music, melody and tempo may not carry over perfectly.** If that matters, replace the music
  track of the joined video in post.
- **Switching speakers:** if the next clip uses a different voice reference, remove the audio from
  the previous clip first. Otherwise the earlier speaker's voice can carry over into the new
  speaker's lines.
- **Cuts and scene changes** (a new shot, location or time): an extension can start on a cut, and
  the characters, context and sound still carry over from the previous video. Say so at the start of
  the prompt: "Hard cut to …".
- **Continuous action:** otherwise ask for the shot to continue ("Continue seamlessly …"), and
  extend from the previous video rather than starting a new clip from its last frame. An extension
  carries over the sound, the look of people and places, and other context from the whole previous
  clip; a last frame carries one still picture. Don't attach the previous clip's last frame as an
  image reference on a continuous join either. Character sheets still go on every clip.
- **Call the clip you extend "the previous video"** in the prompt. Tags such as `@Video1` name only
  the reference videos you attach, never the clip you extend.

**Keeping voices consistent across extensions**

Across a chain of extensions, a character's voice can drift even with character sheets on every
clip. To help keep voices consistent, reuse an existing voice sample or extract a clean stretch of
each speaker talking alone (without other voices or loud music) from the first clip where they
speak. Attach that sample as a voice reference (`@Audio1`, …) only on later extension clips where
that character speaks, bound to the speaker and their new lines (Section 4).

**Joining the new footage to the previous clip**

The result holds only the new footage. For one complete video, join the previous clip and the new
footage yourself.

- **Join at the output size and frame rate:** unless the user asks for the original's size or frame
  rate, join the new footage to the clip you prepared and sent (24 fps, the output size), not to
  the original file. Converting the new footage to the original's size or frame rate loses detail
  and can show at the seam. If the clip was longer than the API allows and you sent only its end,
  prepare the whole clip the same way and join to that.
- **Match the color:** the two clips can carry different color standards or metadata, e.g.
  BT.709 for the previous clip and BT.601 for the new footage. Before joining, convert the new
  footage accurately to the previous clip's standard and label it the same way. Relabeling it
  without converting, or letting the joining tool convert it, may shift the color at the seam.
- **HDR video** (common from phones) is not refused but converted to SDR, which can be lossy, so the
  new footage may not match an HDR previous clip at the seam.
  Converting the clip to a standard SDR profile (such as BT.709) yourself, before sending it, may
  help the new footage continue it seamlessly; then join that SDR copy.
- **Avoid a sound gap:** if the previous clip's audio track ends a few milliseconds before its
  picture, the joined video has a gap at the seam. Rather than padding it with silence, fill it with
  the clip's last few milliseconds of audio played backwards, so the new audio still starts with its
  picture. A short crossfade (about 10 ms) into the new audio can smooth it further.

***

## 9. Long videos and multi-clip stories

**Decide the approach by length and dialogue**

| Target                   | Approach                                                                       |
| ------------------------ | ------------------------------------------------------------------------------ |
| Up to \~12 s             | Generate in one take.                                                          |
| \~13–29 s, no dialogue   | Generate in one take. Don't split it into chunks; that tends to look worse.    |
| \~13–29 s, with dialogue | Generate in one take, review it, and repair the second half if needed (below). |
| \~30 s                   | Generate in one take, review it, and repair the second half if needed.         |
| Over 30 s                | Generate a 20–30 s opening, then add 8–10 s extensions.                        |

**Generate first, then repair the end**

1. Generate the full length in one take.
2. Review it: watch the whole clip, check that every line of dialogue is present and spoken once,
   and look for late breakdowns, reversed endings, garbled text or unwanted cuts.
3. If the second half has problems, keep the good opening and cut at a natural **pause in the
   audio** (a breath or gap between sentences) so you don't slice through a word. If music or
   ambient sound has no clear pause, cut at a quiet moment, a sentence boundary or a clean visual
   transition.
4. Regenerate only the remainder as an extension of the kept opening, using the original prompt's
   wording for the remaining part. Make two takes if you can.
5. Join the opening and the best new ending, and **compare the result against the original**. Keep
   the repair only if it is clearly better: no motion jump or replay at the seam, no cut-off
   sentence, no obvious volume jump. Often the original is the better choice.

**Stories with recurring characters**

- Make a **character sheet for each character first.** Generate the first scene from the text
  **and** the sheets, then extend clip by clip, passing the text and the same sheets every time.
- Choose each clip's length by how much story it has to tell.
- When a character returns in a later, non-adjacent scene, take a sharp frame of them from their
  earlier clip and attach it with their sheet to keep their in-scene look consistent.
- For speaking characters, reuse a voice sample (or extract clean solo speech from the first clip
  where they speak) as a voice reference on later clips where they speak (Sections 4 and 8).
- Music may not carry over perfectly from clip to clip. For one consistent score, replace the music
  track of the finished edit in post.
- When joining clips, keep loudness consistent between them and avoid re-encoding several times.
  Each re-encode lowers quality.

**Quick-cut stories with one reference per shot**

- At roughly 1.5 seconds per shot, aim for about 16 or fewer shots in one request. Longer, denser
  sequences are more likely to omit a subject. This is a guideline for that pacing, not an API
  limit or a universal shot-count rule.
- For a longer storyboard, consider multiple requests while preserving the planned shots and
  continuity. Sharing shots between subjects is another option, but gives up one shot per subject
  and can change the requested order or ending. Agree on that tradeoff before changing those
  requirements, and check every subject's assigned shot.

***

## 10. Quick troubleshooting

| What you see                                                                               | What to do                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Characters talk when you wanted silence                                                    | Add "no speech".                                                                                                                                                                                     |
| Music plays despite "no music"                                                             | Replace the audio in post.                                                                                                                                                                           |
| Invented words or smudged text on a sign, menu or page                                     | Write the exact words in the prompt, also when a reference image carries them. If errors remain, use a reference image with verified lettering, or overlay the text in editing.                      |
| Subject doesn't match references                                                           | Fix conflicting images first. Images tend to outweigh contradictory text, and a conflicting frame can override a sheet.                                                                              |
| Small accessories vanish or swap between people                                            | Check the count guidance in Section 3, name must-keep items, and inspect each subject. For crowds, try checked keyframes; splitting the same cast into smaller shots is not a reliable identity fix. |
| People are missing, duplicated or mixed up                                                 | Check every face and the supplied frames, especially in a large cast. Preserve required group shots while repairing keyframes or trying another take.                                                |
| Everyone stands in a row                                                                   | Give people explicit positions and actions; repair a lineup in the keyframes before generating again.                                                                                                |
| A place appears only on a poster or screen                                                 | Assign it as the setting of the intended shots and remove conflicting location instructions.                                                                                                         |
| The wrong person speaks, or repeats the voice sample's words                               | Bind the voice to a named speaker and script the exact line (Section 4).                                                                                                                             |
| A supplied intermediate state appears at the wrong time                                    | Treat prompted times as guidance. Check the state and transitions; use controlled animation or editing when exact timing is required.                                                                |
| A quick-cut story omits a subject                                                          | Review every shot; preserve the requested order when simplifying or splitting the sequence (Section 9).                                                                                              |
| Mannequin-like people from a layout image                                                  | Remove "render/mannequin/placeholder" wording; make the layout photoreal first.                                                                                                                      |
| Lip sync is off with a song or dialogue                                                    | Write the lines in the prompt with timestamps.                                                                                                                                                       |
| Cloned voice sounds wrong                                                                  | Remove voice adjectives; use a 10–12 s voice clip; one speaker per clip for similar voices.                                                                                                          |
| Input video is refused, or the wrong frames or audio are used                              | Check the clip against the API's input rules and prepare it as in Section 1 (Preparing input videos).                                                                                                |
| Edit continues the video instead of restyling it                                           | Say "restyle @Video1, do not continue it".                                                                                                                                                           |
| Edit returns an unchanged copy                                                             | Drop "preserve 100%, only change X" wording and state the edit plainly; then try describing the target scene.                                                                                        |
| A swapped-in person looks pasted on (sharper, lit or colored differently from the footage) | Have an image model make the reference look like the video first (Section 5).                                                                                                                        |
| Audio changed after a visual-only edit                                                     | Request soundtrack copying as in Section 4, or put the original audio back on the result in post.                                                                                                    |
| Faces or outfits drift across extensions                                                   | Pass character references on every clip.                                                                                                                                                             |
| Sound drops out where an extension joins the previous clip                                 | If the previous clip's audio ends before its picture, fill the gap with its last few milliseconds played backwards, optionally with a short crossfade (Section 8).                                   |
| Brightness or color jumps where an extension joins the previous clip                       | Before joining, convert the new footage accurately to the previous clip's color standard; for HDR, converting the clip to SDR before sending may help (Section 8).                                   |
| Audio gets muffled or color drifts over a long chain                                       | Use fewer, longer extensions.                                                                                                                                                                        |
| Unwanted jump cut in a long clip                                                           | Ask for "one continuous shot, no cuts", or use shorter clips.                                                                                                                                        |
| Requested darkness comes back brightly lit                                                 | Lock the look with an image-model keyframe.                                                                                                                                                          |
| Props disappear or damage resets in action scenes                                          | Name held props, restate changes at each shot, use shorter shots.                                                                                                                                    |
| Weak motion transfer                                                                       | Keep the full body in frame; if the cost is acceptable, generate several takes and keep the best.                                                                                                    |
| The video follows the previs at first, then drifts                                         | Keep each previs piece to about 10 s or less, ending on a cut (Section 7).                                                                                                                           |
| A quick cut in the previs is skipped                                                       | Hold each previs shot for about 3 s or more.                                                                                                                                                         |
| A shape faces or moves the wrong way                                                       | Mark its front in the previs, or state the direction in the prompt.                                                                                                                                  |