# Space Launches

Explore 32 space launches from 1957 to 2023 on an interactive 3D globe. Follow Sputnik 1 through its first orbit, watch Apollo 11 leave Earth, or track the International Space Station.

## Run locally

From the project directory, start a static server.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [Space Launches](http://127.0.0.1:8080/) in a WebGL browser. Opening `index.html` directly can prevent the browser from loading textures. The project includes its dependencies and assets. No build step is required.

## Launch vehicles in Blender

Choose **Rocket 3D** on any mission card or **Rockets** in the 3D catalogue. Try [Saturn V](?mission=apollo-11&explore=lv-saturn-v), [Discovery](?mission=hubble&explore=lv-discovery) or [Atlas V 541](?mission=perseverance&explore=lv-atlas-mars). The detail button cycles through the engines, nose and full stack. Double-click to inspect a component.

The 27 Blender models cover 32 launches. They use [photographs, drawings and family references](assets/launchers/Sources.md). The three Apollo flights share an exterior based on AS-506. Markings, joints, nozzles, surface finishes and some dimensions are approximate. Flight mode uses the original spacecraft and deployment rigs after separation.

The [catalogue](assets/launchers/catalog.js) maps dates to models. Each compressed GLB uses a 100-unit Y-up frame with separate nodes for the animated components. In flight, simple geometry stands in during loading or on failure. Run `node scripts/check-launchers.cjs` to validate coverage, dimensions, staging components and previews.

## Interactive 3D scenes

In **Auto**, the flight camera cuts from the approach to a local 3D landing site. The same clock, log, pause button, zoom and slider work throughout. Choose **Lunar landing** or **Mars landing** on a mission card to start there. These links open paused at the start of the sequence.

- [Apollo 11](?mission=apollo-11&phase=landing) follows Eagle through powered descent, touchdown, two astronauts descending the ladder, the flag ceremony and liftoff. The first step cues the Armstrong recording. The crew carries a folded flag and extends it on site. The ascent stage returns to dock with Columbia in 3D. Event times follow the [NASA flight timeline](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm).
- [Apollo 15](?mission=apollo-15&phase=landing) follows Falcon through landing at Hadley–Apennines. Watch the crew [lower and unfold the rover](?mission=apollo-15&phase=rover), board it, drive and [collect soil at Station 6](?mission=apollo-15&phase=samples). Follow [liftoff and docking with Endeavour](?mission=apollo-15&phase=liftoff), then [the flight home](?mission=apollo-15&phase=return) through reentry and Pacific splashdown. The three drives share a compressed route on procedural terrain. The scenes reuse the Apollo 16 rover, the Apollo 11 spacecraft models and the existing suits. Distances, gestures and folding mechanisms are illustrative.
- [Luna 17](?mission=luna-17&phase=landing), [Chang’e 3](?mission=change-3&phase=landing) and [Chandrayaan 3](?mission=chandrayaan-3&phase=landing) deploy their rovers using ramps or a lift.
- [Pathfinder](?mission=pathfinder&phase=landing) opens its petals after landing on airbags. [Curiosity](?mission=curiosity&phase=landing) and [Perseverance](?mission=perseverance&phase=landing) descend on bridles before the sky crane flies clear.

For Apollo 11 and 15, Auto switches to the joined spacecraft at lunar approach. Jump to [Eagle separation](?mission=apollo-11&phase=undock) or [Falcon separation](?mission=apollo-15&phase=undock) to watch the turn before descent. The local scenes use a procedural lunar landscape, illustrative motion and approximate altitudes. Mars transfer times and robotic surface schedules are approximate. If a detailed model fails to load, a simplified scene plays in place. Run `node scripts/check-landings.cjs` to check the clock and log transitions.

Open **3D** in the header for the optional model catalogue. Escape returns to the previous view. Drag to orbit, scroll or pinch to zoom, and double-click a part to focus. The three Apollo animations have playback and seeking. The Blender still is a separate comparison view.

Direct links accept a view ID from [scenes.json](assets/exploration/scenes.json), for example [the Apollo 11 flag](?mission=apollo-11&explore=flag), [the Apollo 16 LRV](?explore=drive), [Jezero crater](?mission=perseverance&explore=perseverance) or [Eagle](?mission=apollo-11&explore=eagle). Apollo 16 is available in the viewer only. Opening a scene leaves the launch chronology intact.

The spacecraft and surface catalogue contains 30 views of 27 Blender scenes. The viewer fetches compressed GLBs on demand and uses the existing Three.js r160 runtime. Meshes, materials, surface detail, lighting, orbital backgrounds and dust are adapted for real-time playback. The astronauts are generic figures. The flag scene uses a later lunar module variant. The reconstructions and panorama placement are illustrative. Run `node scripts/check-exploration.cjs` to verify the local assets.

### Scene credits

- Apollo lunar module geometry by [Michael D. Carbajal for NASA](https://science.nasa.gov/3d-resources/apollo-lunar-module/). Landing surfaces incorporate adapted [NASA terrain meshes](https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Printing). The LRV, suited figures and other custom meshes were modelled from reference imagery.
- The first seven orbital spacecraft and six Mars mission scenes use adapted [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models). The scene catalogue lists the primary visual reference for each view.
- The Blender stills use [NASA Goddard / Ernie Wright lunar maps](https://svs.gsfc.nasa.gov/4720/) and a rescaled [Solar System Scope Mars map](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Three.js](https://github.com/mrdoob/three.js/tree/r160/examples/jsm) GLTFLoader, toTrianglesDrawMode and OrbitControls use the global build. See [Three.js license](assets/LICENSE-three) and [meshoptimizer license](assets/exploration/LICENSE-meshoptimizer) for the bundled code and decoder.

Mars horizon photographs are cropped, rescaled and wrapped around the landing sites.

- [Perseverance](https://science.nasa.gov/resource/mastcam-zs-first-360-degree-panorama/) · NASA/JPL-Caltech/ASU/MSSS
- [Curiosity](https://science.nasa.gov/photojournal/nasas-curiosity-looks-back-after-reaching-elevation-milestone/) · NASA/JPL-Caltech/MSSS
- [Spirit](https://science.nasa.gov/photojournal/lookout-panorama-from-spirit/) · NASA/JPL/Cornell
- [Opportunity](https://science.nasa.gov/photojournal/panorama-from-cape-verde/) · NASA/JPL-Caltech/Cornell
- [InSight](https://science.nasa.gov/photojournal/insight-sol-14-panorama-2/) · NASA/JPL-Caltech
- [Viking](https://science.nasa.gov/resource/first-color-image-from-viking-lander-1/) · NASA/Michael D. Carbajal, NASA/JPL-Caltech/University of Arizona
- [Sojourner](https://science.nasa.gov/photojournal/twin-peaks-in-360-degree-panorama/) · NASA/JPL

## Deploy to GitHub Pages

1. Open [Settings → Pages](https://github.com/karashevich/SpaceLaunches/settings/pages).
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/ (root)**, then click **Save**.
4. Once deployment finishes, open [Space Launches on GitHub Pages](https://karashevich.github.io/SpaceLaunches/).

The empty `.nojekyll` file tells GitHub Pages to serve the static files directly. Subsequent pushes to `main` update the site.

## Releases

Select the version under **Launch timeline** to read the changelog in the current language. To publish a release, prepend a dated entry with Russian and English notes to `releases.js`. The first entry sets the version displayed on the site. Use semantic versioning and tag the release commit with the matching `vMAJOR.MINOR.PATCH` tag. Push both the commit on `main` and the tag to GitHub.

## Explore the timeline

- Select a launch on the timeline, use the arrow keys, or search **All missions**. Adjust event spacing with the timeline buttons or Ctrl/⌘ and the mouse wheel.
- On touchscreens, swipe left or right on the mission name or date to change missions. Tap to launch, pause or resume playback. Swipe up to launch or resume and down to exit playback.
- Drag Earth to rotate it. Zoom with the wheel or the zoom buttons. The crosshair returns to the launch site.
- Hover over a rocket or select it to inspect its specifications. Open **Mission** for the history and archival material.
- Select **Launch** to start playback and hear archival radio clips where available. Turn on music in the header, then use ‹ and › beside the title to switch tracks. The selected track loops and is remembered locally. The pixel meter uses Web Audio frequency analysis.
- English is the default. Use **RU** or **EN** to switch languages without leaving the scene.

## Flight playback

Use the speech bubble beside the mission name to show or hide selected radio exchanges for Vostok 1, Apollo 11 and Apollo 13. Before the first exchange, the panel shows when it will begin. Tap the transcript to open its source.

Select a flight log entry or drag the slider to pause at a particular event. **Story** speeds up long transfers smoothly and keeps a steady pace through stage and spacecraft separation. The log shows mission time.

For Earth orbit and lunar missions, choose a constant rate from 1× to 86,400×. At 1×, one second of playback equals one second of flight. Other launches offer 0.5×, 1×, 2× and 4×.

**Follow** keeps the spacecraft in view with the camera aligned to the local vertical. If selected early, tracking begins at separation. Drag in **Close-up** to rotate the spacecraft or in **Overview** to rotate the scene. Rocket scale changes between launch pad, staging and orbital views.

### Spacecraft separation

Press Play on any of these paused local scenes. Drag the time slider in either direction to inspect the hardware. The route fades out during close shots and returns in the overview.

- [Sputnik 1](http://127.0.0.1:8080/?mission=sputnik&phase=release) leaves the core stage and extends its four antennas.
- [Hubble](http://127.0.0.1:8080/?mission=hubble&phase=release) unrolls its solar arrays while the shuttle arm holds it above the bay, following [NASA’s deployment account](https://science.nasa.gov/mission/hubble/observatory/missions-to-hubble/deployment/).
- [Webb](http://127.0.0.1:8080/?mission=webb&phase=panels) starts opening its solar array 69 seconds after separation, as shown in [ESA’s launch footage](https://www.esa.int/media/webb-separation-from-ariane-5-en-360868). The launch sequence ends before the [later deployments](https://science.nasa.gov/mission/webb/deployment/).
- [Apollo 11](http://127.0.0.1:8080/?mission=apollo-11&phase=release) turns around, docks and extracts Eagle. [Lunar undocking](http://127.0.0.1:8080/?mission=apollo-11&phase=undock) transfers tracking to Eagle.
- [Venera 7](http://127.0.0.1:8080/?mission=venera-7&phase=descent) releases its descent capsule and deploys a parachute.

Mechanisms, clearances, relative velocities and intermediate timings are illustrative. Vehicles from the same family share simplified hardware. Run `node scripts/check-deployment.cjs` to test clock continuity, line visibility, docking alignment and hinge motion.

### Apollo 11 walkthrough

Select **Apollo 11 → Launch → S-IVB restart**, then resume playback to watch the burn towards the Moon. The automatic camera follows liftoff, shows the parking orbit, pulls back during the transfer and zooms in for arrival.

With the local server running, open a paused scene at [first-stage separation](http://127.0.0.1:8080/?mission=apollo-11&phase=stage1), [second-stage separation](http://127.0.0.1:8080/?mission=apollo-11&phase=stage2) or [lunar landing](http://127.0.0.1:8080/?mission=apollo-11&phase=landing).

All three Saturn V missions let you follow a detached stage and return to the spacecraft at the same mission time. At predicted impact, the camera returns automatically and playback continues. NASA's [Apollo 11](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm), [Apollo 13](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_13h_Timeline.htm) and [Apollo 15](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_15i_Timeline.htm) timelines provide separation, ignition and predicted impact times. The descent arcs and reentry glow are illustrative. A glowing stage may survive reentry. Other rockets use simplified staging models by vehicle family.

## How the reconstruction works

`data.js` stores launch regions, vehicle parameters and UTC events. `scene.js` builds the globe, wireframe rocket models and launch animation. `app.js` manages the catalogue and controls. `instruments.js` handles crews, badges and audio.

Markers identify launch regions rather than individual pads. Spacecraft and launch towers are enlarged for visibility. Historical flights are reconstructions without live telemetry.

### Earth orbit and Sputnik 1

In Story mode, each point on the solid trail is anchored to the rotating Earth at the time of passage. The dotted line shows the path ahead. Earlier trails fade on repeated passes. Long intervals use representative orbits with matching Earth rotation.

At constant playback rates, Earth rotation and spacecraft motion follow the selected time. After the first revolution, the display shows the current orbit in an inertial frame. Historical orbital elements remain fixed until the approximate decay phase.

For Sputnik 1, `trajectory.js` uses one set of points for ascent and the first orbit. The clock accelerates after liftoff. Published altitudes vary slightly. The model uses an [initial orbit](https://ftp.russianspaceweb.com/sputnik_mission.html) of 228 × 947 km, an inclination of 65.1° and a period of 96.2 minutes. It solves Kepler’s equation for position along the ellipse. Space Launchesl decay, intermediate altitudes, attitude and phase are illustrative. Sputnik 1 had no landing.

`launchpad.js` models the pad in local coordinates measured in metres. The R-7 8K71PS is 29.17 m long according to [NASA’s vehicle data](https://www.nasa.gov/wp-content/uploads/static/history/SP-4408pt2.pdf#page=422). The tower and buildings are artistic reconstructions. The ascent path interpolates between key events. See also [NASA’s PS-1 reference](https://www.nasa.gov/wp-content/uploads/2023/04/sp-4405.pdf#page=124).

### Lunar missions

The Earth–Moon view shows the full geocentric route. The solar view shows Earth's annual orbit and the segment covered during the mission. A bright circle marks the future encounter near the Moon. Light markers highlight the Sun and Earth at a distance. The lunar close-up shows the nearby trajectory relative to the Moon’s centre.

- The [Apollo 11 ascent table](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11d_Ascent_Phase.htm), [NASA timeline](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm) and [mission report](https://sma.nasa.gov/SignificantIncidents/assets/a11_missionreport.pdf) provide event times and reference states. The second S-IVB burn lasted 346.83 seconds. The translunar reference state is specified ten seconds after cutoff.
- The [Apollo 15 timeline](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_15i_Timeline.htm) and [translunar reference states](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_15f_Translunar_Phase.htm) anchor the flight. The [rover deployment account](https://www.nasa.gov/wp-content/uploads/static/history/SP-350/ch-14-8.html) describes the two tapes and hinged chassis. The [geology transcript, page 110](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a15/Apollo15VoiceTranscript-Geology.pdf#page=110) records the crew choosing sample bag 167 and scooping soil into it on EVA 2. The [mission summary](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_15a_Summary.htm) describes the loss of one of three main parachutes.
- The [Apollo 13 timeline](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_13h_Timeline.htm) and [mission report](https://sma.nasa.gov/SignificantIncidents/assets/apollo-13-mission-report.pdf) cover the flyby and return, including the PC+2 burn. Robotic missions draw on NASA’s [Beyond Earth](https://www.nasa.gov/wp-content/uploads/2018/09/beyond-earth-tagged.pdf) and ISRO’s [Chandrayaan-3 manoeuvre history](https://www.isro.gov.in/Chandrayaan3.html).
- [JPL DE421 ephemerides](https://ipnpr.jpl.nasa.gov/progress_report/42-178/178C.pdf) provide Earth, Moon and Sun positions. Earth rotates from liftoff with a period of 86,164.0905 seconds. Earth and Moon radii are 6,371 and 1,737.4 km. Lighting, camera and spacecraft share one clock.

`scripts/lunar.py` starts with a Lambert solution and numerically integrates the transfer under the gravity of three bodies. Two arcs match in position and velocity. Boundary conditions account for the combined effect of midcourse corrections.

The ascent profile, some burn durations and directions, landing, liftoff and atmospheric entry are approximate. Some robotic mission events and orbital planes are estimates. The model omits lunar libration, eclipse shadows, planetary oblateness and some perturbations.

### Venus and other destinations

The Venus routes fit into one schematic view. Venera 1 passes Venus on a projected trajectory after contact is lost. Venera 7 reaches the surface. The camera zooms in for descent module separation, parachute deployment and hard landing. Transition times are illustrative. See [NASA’s Soviet planetary mission history](https://ntrs.nasa.gov/api/citations/19910073587/downloads/19910073587.pdf#page=72) and [lander survey](https://solarsystem.nasa.gov/system/downloadable_items/159_Technology_Reports_-EE-Report_FINAL_20072.pdf#page=51).

Other interplanetary missions show departure from Earth on a hyperbola with an assumed excess speed of 3.2 km/s. Outside lunar missions, the Sun’s direction is estimated for the launch date. Missing launch times default to noon UTC.

### Space stations

**Stations** includes four historical launches and tracking views for the ISS and Tiangong. Mir’s history includes an animated reconstruction. Assembly is represented by switching from a single module to the assembled station. Docked vehicles and solar array orientations are illustrative. Space Launchesl altitude is shown to scale relative to Earth.

`stations.js` loads local orbital elements and requests updates from CelesTrak for the [ISS](https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE) and [Tiangong](https://celestrak.org/NORAD/elements/gp.php?CATNR=48274&FORMAT=TLE). [satellite.js](https://github.com/shashwatak/satellite-js) runs SGP4 using the system clock. The display shows the element epoch in UTC. If data are missing or more than seven days from the current time, a demonstration orbit appears without coordinates. Predicted positions can diverge from actual positions after manoeuvres.

Historical references include [Mir](https://www.nasa.gov/history/35-years-ago-launch-of-mir-space-stations-first-module/), [ISS assembly](https://www.nasa.gov/international-space-station/international-space-station-assembly-elements/), [Unity](https://www.nasa.gov/international-space-station/unity-module/) and [Tiangong assembly](https://english.www.gov.cn/news/videos/202211/01/content_WS6360845fc6d0a757729e2038.html).

## Development

Run the orbit checks and test playback, seeking and speed transitions near early mission events with Node.js.

```sh
node scripts/check-orbits.cjs
node scripts/check-playback.cjs
```

To regenerate the lunar tables, install NumPy, SciPy, Skyfield and skyfield-data, then run `python3 scripts/lunar.py` from the project root. The browser reads precomputed tables from `assets/` and needs no Python runtime.

## Sources and credits

- [Three.js r160 and Earth texture](https://github.com/mrdoob/three.js/tree/r160/examples/textures/planets), [Moon texture](https://github.com/mrdoob/three.js/tree/r160/examples/textures/planets), [clouds](https://github.com/turban/webgl-earth) and [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope).
- [Yuri Gagarin’s “Let’s go!”](https://commons.wikimedia.org/wiki/File:Gagarin-Poyekhali.ogg) and [NASA Historical Sounds](https://www.nasa.gov/historical-sounds/).
- NASA and ESA/Hubble images include [Pillars of Creation](https://esahubble.org/images/heic1501a/), [Orion](https://esahubble.org/images/heic0601a/) and [Hubble Ultra Deep Field](https://esahubble.org/images/heic0406a/). Each image page lists the full credits.
- Mission history draws on [early human spaceflight](https://www.nasa.gov/history/60-years-ago-soviets-select-their-first-cosmonauts/), [Venera](https://nssdc.gsfc.nasa.gov/planetary/venera.html), [Voyager](https://science.nasa.gov/mission/voyager/), [OSIRIS-REx](https://science.nasa.gov/mission/osiris-rex/osiris-rex-faq/) and [Chandrayaan-3](https://www.isro.gov.in/ISRO_EN/Chandrayaan3_Details.html).
- [Electric Dreams](https://www.scottbuckley.com.au/library/electric-dreams/), [Twilight Echo](https://www.scottbuckley.com.au/library/twilight-echo/) and [Neon](https://www.scottbuckley.com.au/library/neon/) by Scott Buckley — [www.scottbuckley.com.au](https://www.scottbuckley.com.au/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The browser loops the original MP3s and adjusts playback volume.
- [Solar System Scope](https://www.solarsystemscope.com/textures/) provides Earth Day Map 8K, Venus Atmosphere 2K and Stars Milky Way 2K under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The browser applies colour correction and lighting and renders Earth in greyscale.

### Voyager in flight

Launch Voyager 1 or 2 and select a planet on the flight ruler to jump to its encounter. Drag to rotate and use the zoom controls. The final waypoint shows the estimated position on 17 December 2026. Distances are straight-line distances from Earth and the Sun, independent of the display scale.

- [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) supplied the XYZ vectors in `assets/solar/vectors.js` (Sun center 500@10, ecliptic J2000, AU, TDB). The order is 1, 2, 399, 4, 5, 6, 7, 8, −31, −32. Samples start on 21 August 1977, except Voyager 1 on 6 September 1977. The interval is 60 days for the outer planets and 10 days otherwise. The local tables in `assets/solar/encounters.js` give planet-relative JPL Horizons vectors in km at 10-minute intervals for each probe and hourly for selected moons. Closest approaches use the nearest sample in TDB. The first hours before the local tables begin are interpolated from Earth. The [NASA mission table](https://science.nasa.gov/specials/apps/voyager-vital-signs/table/) gives more precise current readings.
- The overview is Sun-centered with linear distances. The camera switches to a planet-relative trajectory for close encounters. Small bodies have a minimum screen size for visibility. Orbit guides, asteroid positions and axial orientations are illustrative.
- Planet and Sun maps in `assets/solar` by [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The Kuiper belt marker indicates a heliocentric distance of 50 AU, near the outer edge of the [main belt](https://science.nasa.gov/solar-system/kuiper-belt/facts/). Ice particles illustrate its distribution. At Jupiter, zoom in to follow Io. At the final waypoint the camera looks back from the probe. Drag the Voyager–Earth slider, scroll, or select either endpoint to move the camera along the line of sight. The spacecraft stays at its recorded position.

### Voyager hardware

Select **Probe · 3D** in either Voyager flight. Drag to rotate, use the wheel or ± to zoom, and select **Fit** for the full assembly. Press **Deploy** or scrub the slider to inspect the articulated booms. Both flight views use the deployed 3D model with its dish pointed toward Earth. The model is enlarged for visibility.

The meshes and three texture maps in `assets/voyager` are adapted from the [NASA VTAD Voyager model](https://science.nasa.gov/resource/voyager-3d-model/). The original textured triangles have been repacked into indexed assemblies for the bus, science platform, RTGs, magnetometer and two antennas. Both probes use NASA's shared model. Dimensions follow the [NASA mission FAQ](https://science.nasa.gov/mission/voyager/frequently-asked-questions/). Deployment is an illustrative, time-compressed reconstruction. The [1977 mission press kit](https://ntrs.nasa.gov/citations/19770079866) describes the sequence. A [video explanation by Carol Meier](https://www.youtube.com/watch?v=WvKvqidwRVw) illustrates the mechanisms.
