# Discovery and Hubble · STS-31

[Mission](../../index.html?mission=hubble) · [Flight archive](../../index.html?mission=hubble&phase=film) · [Observations](../../index.html?mission=hubble&phase=photos)

The film is an edited selection of [NASA Goddard’s STS-31 Mission Highlights Resource Tape](https://svs.gsfc.nasa.gov/13081/) with its original sound. The 4:3 video was cropped at the edges, denoised and encoded as H.264/AAC. Source intervals are in seconds, given as start and duration.

| Start | Duration |
| --- | --- |
| 588 | 28 |
| 650 | 10 |
| 698 | 10 |
| 750 | 20 |
| 1263 | 11 |
| 1312 | 11 |
| 1332 | 15 |
| 1383 | 7 |
| 1617 | 21 |
| 2194 | 15 |
| 2215 | 10 |
| 2249 | 7 |

Photographs from the [NASA Image and Video Library](https://images.nasa.gov/search?q=STS-31) retain their NASA identifiers as filenames. The stills illustrate each chapter and can show a different instant from the movie. See also [NASA’s deployment history](https://science.nasa.gov/mission/hubble/observatory/missions-to-hubble/deployment/). The 3D sequence compresses the timeline and approximates the arm motion and geometry.

NASA/ESA observations come from [ESA/Hubble](https://esahubble.org/images/). Each image in the gallery links to the original with its credits. The added observations are [M51](https://esahubble.org/images/heic0506a/), [NGC 6302](https://esahubble.org/images/heic0910h/), [Mystic Mountain](https://esahubble.org/images/heic1007a/) and [Andromeda](https://esahubble.org/images/heic1502a/).

## Discovery OV-103 and Canadarm

The Blender reconstruction uses [NASA orbiter dimensions](https://www.nasa.gov/reference/the-space-shuttle/), [Canadian Space Agency arm specifications](https://www.asc-csa.gc.ca/eng/iss/canadarm2/canadarm-canadarm2-canadarm3-comparative-table.asp) and STS-31 photographs S31-S-074, s31-04-027 and s31-76-016 for the planform, bay and arm. The editable orbiter uses metres. One exported stack unit represents 0.56 m. The 15 m arm is approximated with two fixed booms and a wrist. Cross sections, thermal blankets, decals, grapple and choreography are visual approximations.

Build with Blender 5.3 in background mode using scripts/discovery.py. Pass the original lv-discovery.glb from commit 1cdc7d9 and a fresh output directory after --. The exporter retains the original tank and boosters. Set BLENDER_PARTS to the directory containing the Blender skill's parts.py.

The Blender project includes an animated payload reference and a 505-frame inspection sequence at 24 fps. Frames 65, 185, 282 and 440 mark arm deployment, grapple, array deployment and release. Run the build from the repository root with Node on PATH. The pose sampler uses the flight solver in deployment.js. The browser adds its own detailed Hubble antennas, thermal blanket texture and flight path.
