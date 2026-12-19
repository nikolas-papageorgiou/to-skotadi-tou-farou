#!/usr/bin/env python3
"""Playthrough tests for «Το Σκοτάδι του Φάρου».

Plays the game the way a player does (hotspots, dialogue box, option buttons,
inventory, keypad, switch panel) in headless Chromium, through several moral
paths to an ending card. Fails (exit 1) on any console error, page error,
failed local request, unexpected external request, horizontal overflow at phone
width, an unexpected ending, a blank canvas (#cv) in any visited scene, or a wrong
depth order between the hero and characters/occluders (RND.order), or a walk-mesh
problem (check_nav: paths around obstacles, every hotspot `at` point and spawn
point free and reachable, no spawn/`at` point with Aris's feet under a
foreground occluder), or a context-cursor problem (check_cursor: cursor kind and
name label over ground / hotspots / held item, double-click run and exit, no
jump through an exit that does not change scene), or a touch problem (check_touch,
390x844 with touch: tap, long-press action ring / examine, ground long-press names,
double tap run / exit, ring closing on an outside tap), or a close-up problem
(check_closeup, B5: monument / keypad / switchboard / ARGOS console open with the
camera push-in over the stage, close with Esc / «Πίσω» / right click / letterbox,
wrong code and wrong order react, the ARGOS log is typed and purged, bug 11:
a reload right after Nikos gives the fuse keeps it).
Screenshots of the close-ups: tests/shots/closeup-<name>-1280.png and -390.png.
check_combine (Ζ9γ1, --only combine): the lantern runs dry at the cave's mouth; oil from Maria or the lighthouse drum;
the tin dragged onto the lantern in the satchel (mouse, and a finger at 390×844), «Χρήση με…» by keyboard (U, arrows, Esc, Enter),
a sensible reply to a senseless pair; success = a change of rhythm; shots combine-*.png. The paths clean/dark/late fill it too.
Ζ9γ2 adds Σ2 (the line «Β-1»: bare hands refused, pliers from the drawer / Pantelis's crate, Markos's tape / the drawer's roll, wrapped
by drag and by keyboard, the cut; advisor asks nothing), Σ3 (the stair dark in the last search, the lantern dry at the first step: Nikos's
storm lamp lit with Pantelis's matches, the half tin, the drum; old saves never stopped), Σ4 («Δύο φορές 22:40» from photo + log and from the
08:00 board; the report's pin for Stathis, «Το έδειξα.» in the conscience, none with a bribe) and, at 390, a vertical swipe that scrolls the satchel.
check_puzzles (Ε5, --only puzzles): ΑΡΓΟΣ's traffic picture (the blind spot, S.f.blind) and the 08:00 board (S.f.green) by mouse,
keyboard and touch, wrong picks with hints, the measure question, report / bribe / conscience / aftermath; shots puzzle-*.png.
check_harbor (Γ2α): parallax layers drift with Aris, the moon dims under a cloud, the lit beam
«touches» the boat (pixels change) and touches nothing while the lamp is dark; shots harbor-lit-1280/390.
check_cape (Γ2β): the same on the cape (parallax, moon under a cloud and ~30% dimmer while lit), the oxblood
bands are not bright red (pixels), the darkness rule (>= 70% of the frame at L* < 33, dark and lit), and the beam
touches rock / rail / store / door once per turn only while lit, every touch under a point of the painted cone;
shots cape-lit-1280/390, cape-lit-rock-1280/390, cape-dark-1280/390.
check_beach (Γ3β): parallax, the far lighthouse's matte bands, the darkness rule, the hull still occluding, the sack
only while S.f.bagTaken is unset (and within the saturation rule), the swash (frozen under reduced motion), and the lit beam
touching hull / plank / sack / cliff under its painted cone with a glint in the wet sand; shots beach-lit/-dark-1280/390.
check_cave (Γ3γ): the lantern as the one light (brighter and warmer round it than the far corners), the darkness rule,
the stalagmite's shadow thrown away from the lantern (darker than the lit side and than with the shadows off), drips that
fall and ripple in the tide pool (frozen but shown under reduced motion), the lantern's flame hidden behind the stalagmite,
the stalagmite still occluding Aris; shots cave-1280/390.
check_rig (Γ4α): Aris's articulated rig (turn, gait, idle, lights); shots rig-1280/390, rig-zoom-1280.
check_npc (Γ4β): Maria / Nikos / Lefteris as live rigs (pixels, idle alive, still under reduced motion, Nikos never a
second light in the cave, the beam touching Maria) and the dialogue portraits (speaker class, none for the narrator);
shots npc-harbor/-cave-1280/390, portrait-<who>.png.
check_atmo (Γ5): rain rising with the clock, fog bands, spray, beam-lit rain, window rain inside, none in the cave, the
ΑΡΓΟΣ glitch flag (#dlg[data-who]), the judgement's warp, their 2D fallback, reduced motion; shots atmo-*.png. The dark
path holds the governor so its judgement runs through WebGL (Γ5α2 note 4).
check_gl / check_nogl (Γ5α1): the WebGL post stage is live by default (#stage.gl, #gl not black, the «Εφέ» button cycles
and is stored, the cave lantern's glow hidden by Nikos in front of Aris), and ?gl=0 is pure Canvas 2D; shots gl-*.png.
check_title / check_endings (Γ6, js/vista.js): the living title scene behind #start (painted, animated only while shown, the
failing lamp lights the lantern and runs a band of light across the title, the ΑΡΓΟΣ eye flares, still under reduced motion,
the lighthouse above the card at 390 touch) and one illustrated frame per verdict in #ePic (distinct pixel signatures, the eye
following f.argos, f.late, the refused hand, stopped when closed, still under reduced motion); shots *-title.png,
title-touch-390x844.png, *-end-<verdict>.png, frame-<verdict>-<w>.png. Run alone: --only title,endings
check_audio (Δ1, js/audio.js; its own Chromium with --autoplay-policy=no-user-gesture-required): SND before any gesture, the
graph after a click (amb / mus / sfx / voice → master → limiter), every sfx key and cue on its bus, Ζ2: NO ducking (every bus
input at 0 dB and every slider gain unchanged during a line — an EQ dip on amb/mus and fewer music voices instead), an ΑΡΓΟΣ line
turning the pulse ΜΗΧΑΝΙΚΟ (one glitch cue per line), 'beat' a stumble of the pulse, the mixer (#bVol → #mix) by
mouse, keyboard (Esc, Tab trap, arrows) and touch, mute via #bSnd, settings persisted across a reload, the verdict motif (pulse
ΗΡΕΜΟ 44 3/4 with its colour) and a title cue; shots mixer-1280/390. Run alone: --only audio
check_ambience (Δ2, js/audio.js, same Chromium flags): one bed per place (title, harbor, tower, inside, beach, cave, end) crossfaded
1.5–4.5 s on a scene change (both beds heard at once, the old one disposed), waves on StereoPanners, the cave's ConvolverNode and
drips, the lamp's hum only while S.f.lit (fainter from the cape), the store's fans louder near it, the rain following ATMO.level()
as density/brightness at a compensated gain (Ζ2; the judgement a lowpass, not quieter; high on the glass, faint in the cave), the
«Περιβάλλον» slider preview,
no events while muted, nothing wired around the mixer. Run alone: --only ambience
check_foley (Δ3, js/audio.js + the rig's heel strikes in js/render.js, same Chromium flags): Aris walked across each of the 5 places
fires one footstep per heel strike with the place's surface (harbor/tower stone, beach sand, inside wood, cave water), panned to his
side of the screen; none while he stands or is teleported; the run variant; the cave's steps reaching its ConvolverNode; every Δ3
foley key once on the sfx bus (door, rattle, keypad, fuse, lantern, paper, book, print, vibrate, photo) and the story moments that
play them (the lighthouse door, a keypad press); 240 steps leave no voice alive (nodes released); muted → nothing made; at most
two ambience beds after rapid scene changes. Run alone: --only foley
check_argos (Δ4, js/audio.js SND.argos + engine.js say()/ask(), same Chromium flags): an ΑΡΓΟΣ line raises his 50 Hz signature,
starts with one computed glitch (80–200 ms) at the same moment as the WebGL glitch cue, then his synthetic voice reads the line
(syllables, typewriter ticks, #dlg.speak cursor) on the voice bus, the pulse ΜΗΧΑΝΙΚΟ, no bus level moving; a click to the next line
cuts it at once; human lines make no voice; the mimicked «Μάρκος Αλεξίου» speaks warm and slides into metal (no glitch), the
screen's «ΣΥΝΘΕΤΙΚΗ» line unmasks it; narration cues (purge…) glitch without a voice; «dead» holds the 50 Hz at its level, gone with the line;
whispers travel across the stereo field (pan changes over time, some cross from one ear to the other) on the amb bus; 30 skipped
lines leave no node alive; nothing while muted; the «Φωνή ΑΡΓΟΥ» slider preview; shots argos-speak-1280/390. Run alone: --only argos
check_music (Δ5 → Ζ2, js/audio.js SND.music()/moment()/pulse; autoplay Chromium): the mood per place (a timbre), a revelation
(horror at once in a 2–4 s equal-power crossfade — no silence — and ΣΠΑΣΙΜΟ into 5/4), ΑΡΓΟΣ speaking (no hush: fewer voices,
ΜΗΧΑΝΙΚΟ, the loudness held), the clock tightening the pulse (tempo, density, the filter — no level), late ×2, lit → happy with
ΛΥΣΙΜΟ and the third, the end themes per verdict with the pulse's colour, voices bounded after 30 rapid switches, mute silences,
RMS −45…−18 dBFS and no clipping on the mus bus (AnalyserNode). Run alone: --only music
check_loudness (Ζ2, PROGRESS.md §0 Β; autoplay Chromium): the clean and the dark path played with the sound on, SND.meter()
sampled every 250 ms (short-term 3 s / momentary 0.4 s RMS per channel, before the sliders): amb / mus / pulse within ±2 dB of
their medians, no sfx / voice event over SND.ref + 2 dB; the exclusions are documented at LOUD_SAMPLER_JS; and the rhythm moves
at the events (the pulse tightens in the search, the revelation changes the metre, the lamp loosens it). FAROS_LOUD_DUMP=prefix
writes the samples as JSON. Run alone: --only loudness
check_store (Ε1): the store on the cape — the first touch (rattle, breathing), the padlock close-up (wheels by arrows, wheel halves,
drag, keyboard digits/arrows/Enter; wrong codes shake and hint, 1887 refused, Esc keeps it shut; 0000 opens it), the store scene
(painted, darkness rule, ≥60 red LEDs blinking on fixed rhythms, all on under reduced motion, dark when ΑΡΓΟΣ is shut down; the
battery cabinet occludes Aris, the cable drum always in front), Markos's wall (passive close-up, S.f.walls + the notes document),
the hatch (S.f.hatch, the breath under the floor), the shed as an exit afterwards, save/load, an old save without the new flags,
the lit beam through the door; then a 390x844 touch phone opens the padlock by taps. The clean path opens it by mouse, the dark
path by keyboard after a wrong 1887; shots lock-*.png, wall-*.png, *-store-*.png. Run alone: --only store
check_lamp (Ε2): the switchboard gives power, not light (S.f.power; the stair becomes an exit), the lamp room at the top (painted,
the darkness rule, the crate of spare lamps occluding Aris, the stair's handrail always in front, the plaque / views / brake), the
lens close-up (the crank held by ΑΡΓΟΣ's brake until the pin is pulled, shutters by mouse and keyboard digits, three turns of the
crank, ΑΡΓΟΣ's own setting read back as «one flash every 4″», a wrong setting stopped with a hint, Esc keeps the state; every other
panel open lights the lamp), the descent to the console for ΑΡΓΟΣ's offer, the lit room (the burner's core, the bull's eye
travelling round the drum, the beam), save/load inside the lamp room and old saves (lit without S.f.power: the stair is open;
only the fuse in: it is not); then a 390x844 touch phone climbs and solves it by taps. The paths: clean by mouse, dark by keyboard
after ΑΡΓΟΣ's own setting is tried, late by mouse; shots lamp-*.png, lens-*.png. Run alone: --only lamp
check_argos_talk (Ε3): the question tree at ΑΡΓΟΣ's console (purpose / directives / maker / responsibility, follow-ups, S.f.aq,
notes, faded asked questions, digits), «Δεν βρέθηκαν αρχεία» without proof, cornered with proof (S.f.argosCornered), the lit trees
(advisor / restore / kill), the store's and lamp room's speakers, the aftermath line; touch at 390x844. Run alone: --only argostalk
check_vault (Ε4): the pulse in «room B′» on ΑΡΓΟΣ's screen after the call (S.f.vitals; the report waits), the store's hatch in each
mode (advisor opens it against his own advice; restored he refuses and lies; shut down he is silent — the maglock's line «Β-1» cut at
the batteries), the vault (painted, darkness rule, strip light, LEDs, Markos as a live rig sitting then standing behind the glass, the
depth order), Markos's tree and the four charges with his shapes (the mirror), the three decisions each to an ending with its mirror
line, the confession as the report's proof, old saves; a 390x844 touch phone talks to him by taps. Every story path now passes the
vault (clean: confess, dark: leave, late: free). Run alone: --only vault
check_menu (ΣΤ1, js/menu.js + OPT / resume() / the typewriter in js/engine.js): the title and pause menu (#mm) by mouse, keyboard
(↑/↓, Enter, Esc) and touch; settings (#opts-ov: master volume, mute, the mixer opened above everything from the title, text size,
text speed, marks) stored in 'faros-opts' and kept after a reload; the typewriter («Αργή»/«Κανονική»: a click completes the line, the
next moves on; «Άμεση» at once); the pause menu autosaves with a picture; slot 2 saved mid-game (flags blind/green/repGreen/board/mConf/
repConf/hatch…, items, notes, docs, place, clock, position) and loaded back after a new game; overwrite and delete ask; no save in the
middle of a dialogue; «Συνέχεια» = the newest save; an old single save is the «Αυτόματη» slot; 44 px targets and no overflow at 390;
shots menu-*, slots-*, opts-* (-1280/-390). Story checks run at «Άμεση» (env FAROS_TEXT_SPEED, see OPTS_INIT_JS). Run alone: --only menu
check_omens (Ε4γ, audio flags) — the second game's omens, quiet: the cough behind the store's racks (once, SND.cough, named as a fan,
none while muted), Markos's watch row on ΑΡΓΟΣ's screen after the vitals (#cuWt 95 → 94, back at 94, ≥ 10 px at 390), his cough and
watch in the vault, the pharmacy box made out to the keeper (S.f.meds), the photo of Δανάη in the satchel's close-up, the epilogue's
pills line; shots omens-*.png. Run alone: --only omens
check_a11y (ΣΤ2, js/keys.js + js/a11y.js): a stretch played by keyboard only (Tab/arrows round the hotspots left to right with the
lamp-light ring and label, Enter acts, E examines, ↓ + Enter picks a choice, I / N / Esc with focus trapped and given back, the pause
menu and the settings), «Κίνηση: μειωμένη» live and kept (html.rm, RMOT), «Πολύ μεγάλο» at 390×844 (no overflow, nothing under 12 px in
the dialogue / satchel / notes / end card), the typewriter's whole line for assistive tech, the end frame's description; shots
a11y-*.png. Run alone: --only a11y
check_perf (ΣΤ3): the title interactive < 3 s on a simulated phone (390×844, CPU 4×, ~10 Mbit/s + 40 ms, no cache) and no long
task > 250 ms while it idles, no scene drawn under the opaque title, in-game frame p95 ≤ 70 ms at 1280 in every scene, the loop /
audio paused while the page is hidden, the audio context suspended while muted, one header row at 390, #sv role=group, #cl emptied
under an overlay, landscape 844×390 playable, a rotation keeps the canvas painted; shots perf-title-390.png, perf-harbor-390.png,
landscape-844x390.png. Run alone: --only perf
check_qa (ΣΤ4): every ending / judgement combination driven through report() → wrongs() → the reckoning's rule → ending()
(ΑΡΓΟΣ × Markos × report and its proof × late, every other input cycled through; all three verdicts; no exception, empty part,
undefined/NaN/null, double space, sentence said twice; Markos never free; the report's preface follows the proof), a text scan
of every Greek literal in js/*.js + index.html + the rendered endings (homoglyphs, final sigma, accents, doubled words, final ν,
space before punctuation, gore words, «κυρα-Μαρία»), Markos's 5–6 choices unscrolled at 1280×800 and ≥ 44 px at 390; shots
qa-end-*.png, qa-markos-*.png. Run alone: --only qa
check_tension (ΣΤ5): the rhythm of dread (js/tension.js) — the four clock-and-story beats (the voice message ~02:38 outdoors after
ΑΡΓΟΣ's log, the steps behind him ~02:52, the screen that measures him ~03:02 inside, the engine at sea and the lantern's gutter
at 03:25) each fire once, only when idle (never under an overlay, a close-up, a dialogue, after the lamp or 03:40), cost no
minute, are moved on by a click or Enter; the gutter is a dim (tdim) under reduced motion; the 03:33 whisper, the clock's .crit;
the whispers come closer (TNS.near / gap); the captain's nod to the blind spot (S.f.noAis + a note); the second-level hint in
«Σημειώσεις» (#nhint) once a goal has stood 14′; a second look is free, a walk costs 3′; the title states 60–75 minutes; shots
tension-*.png at 390x844 and 1280x800. The story paths also assert that the beats fired. Run alone: --only tension
check_walkaway (Ζ1, PROGRESS.md §0 Γ): dialogue that never holds the player — lines move on by themselves (a talk with no question ends
within its computed time, no click), Aris walks while a cinematic goes on, a click/tap on the ground in the middle of a talk makes it
vanish at once (kept in PEND and S.f.dl), the next touch resumes it with the «↩» line and the first unsaid line and only then runs its
done() (Nikos's fuse), a waiting question is never answered by walking away and comes back with «↺», a passive close-up closes on a
click outside it (taking its talk along); 1280×800 mouse and 390×844 touch; shots walkaway-*-1280/-390.png. The other suites play with
window.__FAROS_HOLD = 1 (a line waits for the click, as before Ζ1) unless FAROS_HOLD=0. Run alone: --only walkaway
check_cycles (Ζ3, js/cycle.js, docs/SCENARIO.md §10.1): a clean night's phases 0.Π → 1.Σ → 1.Λ → 1.Α → 1.Τ → 2.Σ (the prologue ends on
the first move after Kyra-Maria; the switches light the beam; the breath — clock ×¼, warm light, the rain easing, no whispers — ends in
its twist by itself, ΑΡΓΟΣ holding the lens); the clock ×1 / ×¼ / 0, the soft limit of 02:48, 03:40 only in the deadline search, the
jumps (3.Τ → max(S.t, 03:20), 4.Α → 05:30), S.f.lit stopping it; every phase's goal; the pulse's entry codes (ΣΦΙΞΙΜΟ / ΛΥΣΙΜΟ / ΗΡΕΜΟ +
ΑΝΘΡΩΠΙΝΟ / ΣΠΑΣΙΜΟ) with amb / mus / pulse within 2 dB across the changes; the 3′ cap (time ×60: a talk is cut and kept, a waiting
question holds it); S.cyc saved and loaded under the new key 'faros-z'; an old save ('faros-ch1', 'faros-slot-N') listed as from the
previous version, not loaded, with its message. The story suites play with window.__FAROS_BREATH = 0 (a twist follows its resolution at
once; FAROS_BREATH=<seconds> is for the isolated suites only — the story paths expect the call right after ΑΡΓΟΣ's decision);
shots cycles-*.png. Run alone: --only cycles
check_k1 (Ζ4, docs/SCENARIO.md §3–§4): the prologue and cycle 1 with their real beats — Π1–Π3 (the coffee question waits, a walk away
hides it, ↺), the search (ΑΡΓΟΣ hidden in standby, never «μηδέν»), Nikos's talk cut by a walk away and taken up with «↩», his lie and
his waiting question (no promise), the switches lighting the lamp (1.Λ), Maria's far voice, the breath in the café (1.Α, Ζ8α),
the twist (1.Τ: the beam held in the café's window, dark, the red screen «ΣΥΜΒΑΝΤΑ: 0» told) → 2.Σ; shots k1-*.png. Run alone: --only k1
check_cafe (Ζ8α, docs/SCENARIO.md §10.9): the scene `cafe` — Maria calls him in from her door, the breath begins inside, a talk cut by
walking out of the door and taken up inside with «↩», the room (warm, no red pixel, the far lighthouse flashing in the glass, the wall
clock = the game's clock, the flames on everyone), Tab round its hotspots, a save inside loads inside, Κ1.Τ held in its window then
dark, Κ2.Σ12 (Lefteris by the stove), Κ2.Α (Danae on its telephone, Nikos asleep), Κ2.Τ (the «voice» from its telephone, no screen
inside; the phone's screen out of the door → 3.Σ); shots cafe-*.png at 390x844 and 1280x800. Run alone: --only cafe
check_intro (Ζ11α, SCENARIO §3.0 Π0α): «Νέο παιχνίδι» without the skip begins in Aris's room (`home`, 0.Π0, 00:40 standing), the lamp out
→ the phone rings → the harbour master's call (walked away from: ↩ at the phone; her question waits, ↺ after 15″), the door's refusals,
uniform, VHF, the card at 01:25 → Π1 at 02:10 with vla0/vlaQ/uniform/vhf; 390×844 touch: the three answers, ?intro=0, skipIntro(). Every
other suite skips the intro (INTRO_JS). Shots intro-*.png. Run alone: --only intro

Usage (from any directory):
    python3 tests/playthrough.py            # all paths against ./index.html
    python3 tests/playthrough.py --orig     # also replay against orig/index.html
                                            # and compare endings + decision logs
    python3 tests/playthrough.py --paths clean,dark
    python3 tests/playthrough.py --headed
    python3 tests/playthrough.py --no-nav   # skip the walk-mesh check

Screenshots go to tests/shots/ (390x844 and 1280x800).
"""
import argparse
import difflib
import functools
import http.server
import re
import socketserver
import sys
import threading
import time
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright
from playwright.sync_api import Browser as _PWBrowser
import os

# ΣΤ1: the dialogue's text speed (js/engine.js OPT) types each line in by default, so a first click completes a line and only the
# second moves on. The story checks were written for lines that appear at once («Άμεση»): every browser context starts with that
# setting unless the page already has one stored ('faros-opts'; check_menu sets its own). FAROS_TEXT_SPEED=default plays with the
# game's own default (the typewriter; Game.advance() clicks on through it), or slow / normal / fast / instant.
TEXT_SPEED = os.environ.get("FAROS_TEXT_SPEED", "instant")
OPTS_INIT_JS = ("(() => { try { if (!localStorage.getItem('faros-opts')) localStorage.setItem('faros-opts', JSON.stringify({speed: '%s'})); } catch (e) {} })();" % TEXT_SPEED)
# Ζ1: dialogue lines now run by themselves (a duration per line; a click only hurries them). The story checks were written to click
# through each line and to look at it while it is on screen, so by default every context sets window.__FAROS_HOLD = 1: a line then
# waits for the click, as before (the only difference from play). FAROS_HOLD=0 plays every suite with the real timing (Game.advance()
# still clicks, which only hurries). check_walkaway (--only walkaway) always plays with the real timing and checks it.
HOLD = os.environ.get("FAROS_HOLD", "1") != "0"
HOLD_JS = "window.__FAROS_HOLD = 1;"
# Ζ3: a breath (js/cycle.js) lasts ~2½′ of real time before its twist. The story checks were written for a twist that follows its
# resolution at once, so every context sets window.__FAROS_BREATH = 0 (FAROS_BREATH=<seconds> gives real breaths, but only the
# isolated suites tolerate it: the story paths expect the twist — e.g. the call after ΑΡΓΟΣ's decision — at once);
# check_cycles (--only cycles) sets its own.
BREATH = os.environ.get("FAROS_BREATH", "0")
BREATH_JS = "window.__FAROS_BREATH = %s;" % (float(BREATH) if BREATH else 0)
# Ζ11α: «Νέο παιχνίδι» begins in Aris's room in Ermoupoli (SCENARIO §3.0 Π0α). Every suite written before it expects the night that
# began at the quay (02:10, 0.Π), so every context skips the intro (window.__FAROS_INTRO = 0 — the same as ?intro=0 or skipIntro());
# check_intro (--only intro) turns it back on in its own page.
INTRO_JS = "window.__FAROS_INTRO = 0;"
_pw_new_context = _PWBrowser.new_context
def _new_context_with_opts(self, *a, **k):
    ctx = _pw_new_context(self, *a, **k)
    if TEXT_SPEED != "default":
        ctx.add_init_script(OPTS_INIT_JS)
    if HOLD:
        ctx.add_init_script(HOLD_JS)
    ctx.add_init_script(BREATH_JS)
    ctx.add_init_script(INTRO_JS)
    return ctx
_PWBrowser.new_context = _new_context_with_opts

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SHOTS = HERE / "shots"
SIZES = {"phone": (390, 844), "desktop": (1280, 800)}
FONT_HOSTS = {"fonts.googleapis.com", "fonts.gstatic.com"}
STEP_TIMEOUT = 20_000  # ms for any single wait (longest walk is a few seconds)

# --- exact option texts (from js/story.js) ---------------------------------
OPT = {
    "photo": "Βγάζω το κινητό και φωτογραφίζω την οθόνη",
    "whyLie": "«Γιατί είπες ψέματα στην εταιρεία;»",
    "bagKeep": "Τον κρατάω ακέραιο",
    "bagSteal": "Παίρνω πεντακόσια",
    "promHonest": "«Δεν μπορώ να σου υποσχεθώ ψέματα.",   # (Ζ4: the promise moved to Κ4.Σ4 — Ζ7; no longer asked in the cave)
    "promYes": "«Σου το υπόσχομαι. Δεν θα το μάθει κανείς.»",
    "coffeeLater": "«Μετά, κυρα-Μαρία. Όταν ανάψει.»",   # Ζ4: Π2
    "coffeeNo": "«Δεν προλαβαίνω.»",
    "n1Know": "«Δεν ξέρω ακόμα τι έγινε. Θα το μάθω.»",   # Ζ4: Κ1.Σ11
    "n1Tonight": "«Απόψε δεν λέει κανείς τίποτα.",
    "stayYes": "«Ως το πρωί.»",   # Ζ4: Κ1.Α
    "stayMaybe": "«Θα δούμε, κυρα-Μαρία.»",
    "lieSea": "«Θα τα πήρε η θάλασσα.»",
    "promHarsh": "«Ένας άνθρωπος κόντεψε να πεθάνει. Θα το μάθουν όλοι.»",   # Ζ7: Κ4.Σ4
    "turn": "Γυρίζω τη μανιβέλα.",   # Ζ7: Κ4.Σ9 (the old «Ανάβω τη λυχνία.»)
    "owned": "«Στείλ' τα. Θα τα πω κι εγώ, πρώτος.»",
    "mkDawnFree": "«Θα τους πάω εγώ. Τώρα.»",   # Ζ7: Κ4.Α
    "mkDawnLeave": "«Δεν ξέρω τίποτα, κυρα-Μαρία.»",
    "restore": "«Επαναφορά.»",
    "advisor": "Μένεις ανοιχτός — μόνο για να προειδοποιείς",
    "bribeYes": "«Εντάξει. Ανθρώπινο λάθος.»",
    "bribeNo": "«Όχι. Και θα γράψω για τη μηχανή σου.»",   # Ζ5: SCENARIO Κ2.Σ13
    "bribeHang": "Κλείνω χωρίς να απαντήσω.",
    "found": "«Βρήκα πού ζεις.»",   # Ζ5: Κ2.Λ
    "kill": "Τραβάω το καλώδιο. Τέλος η μηχανή.",
    "repWeather": "«Βλάβη λόγω κακοκαιρίας. Κανείς δεν ευθύνεται.»",
    "repTruth": "Όλη την αλήθεια:",
    "repStathis": "Για τον Στάθη:",   # Ζ9γ2 (Σ4)
    "shown": "«Το έδειξα.»",
    "lateJustify": "«Έκανα ό,τι μπορούσα. Κανείς δεν μου είπε πόσος χρόνος έμενε.»",
    "handYes": "Μπαίνω μέσα. Της τα λέω όλα.",
}
# Ε4: the vault — Markos's question tree, the charges (the mirror) and the decision (js/story.js markosTalk / mkJudge / mkDecide)
MKQ = {
    "how": "«Πώς βρέθηκες εδώ μέσα;»",
    "why": "«Γιατί σε κρατάει ζωντανό;»",
    "call": "«Απόψε μου τηλεφώνησες.",
    "judge": "«Πριν αποφασίσω, θα μου απαντήσεις.",
    "tests": "«Οι δοκιμές 3 και 4 απέτυχαν.",
    "trials": "«Τον έβαλες σε λειτουργία",
    "saying": "«Ό,τι δεν μετράς, δεν σε κρίνει. Αυτό του έμαθες.»",
    "stathis": "«Τον Στάθη τον έλεγες",
    "enough": "«Αρκετά.»",
    "decide": "«Πρέπει να ανέβω.»",   # Ζ6: «Πρέπει να ανέβω.» brings Markos's question (SCENARIO Κ3.Α)
    "young": "«Γιατί τον έβγαλες έτσι, μισοτελειωμένο;»",
    "free": "«Θα σε βγάλω. Χωρίς όρους.»",
    "leave": "«Έφτιαξες ένα κελί",
    "confess": "αφού πεις δημόσια τι έκανες",
}
MK_SHAPES = {"tests": "jus", "trials": "jus", "saying": "fix", "stathis": "den"}
# every "deny" answer of the reckoning (wrongs() in js/story.js)
DENY = [
    "«Δεν άγγιξα τίποτα. Η θάλασσα τα πήρε.»",
    "«Βοήθησα έναν άρρωστο. Δεν έχω τίποτα να μου συγχωρεθεί.»",
    "«Δεν είπα ψέματα. Είπα αυτό που έπρεπε.»",
    "«Δεν ήταν δικός μου ο σάκος.»",
    "«Του είπα απλώς τι έγινε.»",
    "«Δεν του χρωστούσα τίποτα.»",
    "«Δεν έφταιγα εγώ που βγήκε για ψάρεμα.»",
    "«Δεν φταίει η μηχανή. Οι άνθρωποι φταίνε.»",
    "«Δεν είχε σημασία. Κανείς δεν θα πίστευε μια μηχανή.»",
    "«Είπα την αλήθεια. Ο φύλακας κοιμόταν.»",
    "«Αποκοιμήθηκε. Αυτό είναι γεγονός.»",
    "«Η κακοκαιρία έφταιγε. Τελεία.»",
    "«Δεν άφησα κανέναν. Δεν ήταν δουλειά μου να τον βγάλω.»",
]
EXPECTED = {
    "clean": "Καθαρή συνείδηση",
    "dark": "Βυθισμένος στη μιζέρια",
    "late": "Αξίζει συγχώρεση",
}
EXPECTED_TITLE = {"clean": "Καθαρή συνείδηση", "forgiven": "Αξίζει συγχώρεση", "lost": "Βυθισμένος στη μιζέρια"}

# Returns a stable UI state, or null while something is still animating.
STATE_JS = """() => {
  if (document.querySelector('#stage.dark')) return null;
  if (document.querySelector('#hero.walking')) return null;
  const ov = document.querySelector('.ov.show');
  if (ov) return 'ov:' + ov.id;
  const cu = document.querySelector('#cu.on');  // B5 close-up: null while the camera moves; the keypad/switches wait for input
  if (cu && !cu.classList.contains('ready')) return null;
  if (cu && cu.dataset.cu === 'lens' && typeof lensBusy !== 'undefined' && lensBusy) return null;   // Ζ7: the lens turning (the last turn after ΑΡΓΟΣ's offer)
  if (cu && (cu.dataset.cu === 'pad' || cu.dataset.cu === 'sw' || cu.dataset.cu === 'lock' || cu.dataset.cu === 'lens')) return 'cu:' + cu.dataset.cu;
  if (document.querySelectorAll('#opts .opt').length) return 'opts';
  if (document.querySelector('#dlg[data-st="line"]')) return 'more';  // Ζ1: a line is on screen (it moves on by itself; a click hurries it)
  if (document.querySelector('#dlg.idle')) return 'idle';
  return null;
}"""


# Canvas renderer (js/render.js): the scene must actually be painted on #cv.
# Samples a 24x15 grid of pixels; returns a summary once the current scene's
# layers are rasterised and the canvas shows varied, non-black content.
CANVAS_JS = """() => {
  const c = document.querySelector('#cv');
  if (!c || !c.width || typeof RND === 'undefined' || !RND.ready()) return null;
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  const cols = new Set(); let lit = 0;
  for (let gy = 0; gy < 15; gy++) for (let gx = 0; gx < 24; gx++) {
    const x = Math.floor((gx + .5) * c.width / 24), y = Math.floor((gy + .5) * c.height / 15);
    const i = (y * c.width + x) * 4;
    cols.add((d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3));
    if (d[i] + d[i + 1] + d[i + 2] > 60) lit++;
  }
  return cols.size >= 6 && lit >= 5 ? {scene: S.scene, colours: cols.size, lit: lit} : null;
}"""
ALL_SCENES = {"harbor", "tower", "inside", "beach", "cave", "store", "lamp", "vault", "cafe", "rocks"}   # Ζ8β: + rocks

# Pixel occlusion test: puts the (idle) hero at (x, y), waits two frames and
# returns the mean RGB of a logical rectangle [rx, ry, rw, rh] of #cv.
PIXELS_JS = """([x, y, r]) => new Promise(done => {
  moving = false; hx = x; hy = y; place();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const c = document.querySelector('#cv'), k = c.width / 800;
    const d = c.getContext('2d').getImageData(Math.round(r[0] * k), Math.round(r[1] * k), Math.round(r[2] * k), Math.round(r[3] * k)).data;
    const px = [];
    for (let i = 0; i < d.length; i += 4) px.push(d[i], d[i + 1], d[i + 2]);
    done(px);
  }));
})"""


# Walk mesh (js/path.js) checks for one scene, run in the page. Returns a list of problems and some stats.
#   - every hotspot `at` point and every spawn point (goto() calls) is free and reachable from the scene's
#     first spawn point; every path segment avoids the raw obstacle bands
#   - for every obstacle band with free space above and below it, a straight walk across it yields a path
#     of more than 2 points whose segments do not cross any band
#   - Aris's feet are not covered by a foreground occluder at any `at`/spawn point (bug 10)
NAV_JS = """([id, spawns]) => {
  const bad = [], N = NAV.prep(id), near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < .5;
  const segsOk = P => P.every((p, i) => i === 0 || !NAV.crossesHole(id, P[i - 1], p));
  const from = spawns[0];
  const pts = [...SC[id].hs().filter(h => h.at).map(h => ['at:' + h.id, h.at]), ...spawns.map(p => ['spawn:' + p.join(','), p])];
  for (const [name, p] of pts) {
    if (!NAV.free(id, p[0], p[1])) { bad.push(`${name} ${p} is not on free walkable ground`); continue; }
    const P = NAV.path(id, from, p);
    if (!near(P[P.length - 1], p)) bad.push(`${name} ${p} unreachable from ${from} (path ${JSON.stringify(P)})`);
    else if (!segsOk(P)) bad.push(`${name}: path from ${from} crosses an obstacle`);
    const cov = RND.feetCovered(p[0], p[1]);
    if (cov.length) bad.push(`${name} ${p}: Aris's feet covered by ${cov}`);
  }
  const crossings = [];
  N.raw.forEach((P, i) => {
    const xs = P.map(q => q[0]), ys = P.map(q => q[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, a = [cx, Math.min(...ys) - 9], b = [cx, Math.max(...ys) + 9];
    if (!NAV.free(id, ...a) || !NAV.free(id, ...b)) return;
    const W = NAV.path(id, a, b);
    if (W.length <= 2) bad.push(`walk across ${N.ids[i]}: path has only ${W.length} points`);
    if (!segsOk(W)) bad.push(`walk across ${N.ids[i]}: path crosses an obstacle ${JSON.stringify(W)}`);
    if (!near(W[W.length - 1], b)) bad.push(`walk across ${N.ids[i]}: does not reach ${b}`);
    crossings.push({id: N.ids[i], a, b, n: W.length});
  });
  if (N.raw.length && !crossings.length) bad.push('no obstacle could be walked across (no free ground above and below any band)');
  return {bad, nodes: N.nodes.length, holes: N.raw.length, crossings};
}"""

# Live walk through the game loop: put Aris at `a`, walkTo(b), sample his position every frame.
WALK_JS = """([id, a, b]) => new Promise(done => {
  moving = false; way = []; hx = a[0]; hy = a[1]; place();
  const trail = [[hx, hy]], t0 = performance.now();
  let fired = 0;
  walkTo(b[0], b[1], () => { fired++; });
  const plan = NAV.last().length;
  const tick = () => {
    trail.push([hx, hy]);
    if (moving && performance.now() - t0 < 8000) return requestAnimationFrame(tick);
    const hit = trail.some((p, i) => i && NAV.crossesHole(id, trail[i - 1], p));
    done({end: [hx, hy], fired, plan, frames: trail.length, hit, walking: document.querySelector('#hero.walking') !== null});
  };
  requestAnimationFrame(tick);
})"""


# Γ5 (Reviewer Γ5 blocking bug): every page counts the save()/restore() depth of #cv's 2D context, so a check can assert
# that each frame leaves the stack balanced (0 between frames). window.__cvSave() → {depth, max, unbalanced}.
SAVE_DEPTH_JS = """(() => {
  const P = CanvasRenderingContext2D.prototype, sv = P.save, rs = P.restore;
  let depth = 0, max = 0, under = 0;
  P.save = function () { if (this.canvas && this.canvas.id === 'cv') { depth++; if (depth > max) max = depth; } return sv.apply(this, arguments); };
  P.restore = function () { if (this.canvas && this.canvas.id === 'cv') { if (depth > 0) depth--; else under++; } return rs.apply(this, arguments); };
  window.__cvSave = () => ({depth, max, under});
})();"""

# Between two frames (a task, not inside RND.draw) the depth must be 0, several times over ~`ms`.
def check_save_depth(pg, where, ms=1200):
    seen = []
    for _ in range(6):
        pg.wait_for_timeout(ms // 6)
        seen.append(pg.evaluate("() => new Promise(r => requestAnimationFrame(() => setTimeout(() => r(window.__cvSave()), 0)))"))
    bad = [d for d in seen if d["depth"] or d["under"]]
    if bad:
        raise TestFailure(f"{where}: #cv save()/restore() unbalanced between frames ({seen})")
    return seen[-1]


class TestFailure(Exception):
    pass


# --- local server -----------------------------------------------------------
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def start_server():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()
    return srv, srv.server_address[1]


# --- game driver ------------------------------------------------------------
class Game:
    def __init__(self, browser, base_url, page_path, label, shots=True, ctx_opts=None):
        self.label = label
        self.errors = []
        self.shots_on = shots
        self.path = ""
        self.painted = set()  # scenes whose canvas was verified non-blank
        self.ctx = browser.new_context(**(ctx_opts or {"viewport": {"width": 1280, "height": 800}}))
        self.ctx.add_init_script(SAVE_DEPTH_JS)
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(STEP_TIMEOUT)
        self.base = urlparse(base_url)
        self.page.route("**/*", self._route)
        self.page.on("console", self._console)
        self.page.on("pageerror", lambda e: self.errors.append(f"pageerror: {e}"))
        self.page.on("requestfailed", self._reqfailed)
        self.page.on("response", self._response)
        self.page.goto(base_url + page_path)
        self.page.wait_for_selector("#start.show")

    # network / console
    def _route(self, route):
        host = urlparse(route.request.url).hostname or ""
        if host in FONT_HOSTS:
            route.fulfill(status=200, body="", content_type="text/css")
        elif host in ("127.0.0.1", "localhost") or route.request.url.startswith("data:"):
            route.continue_()
        else:
            self.errors.append(f"unexpected external request: {route.request.url}")
            route.abort()

    def _console(self, msg):
        if msg.type == "error":
            self.errors.append(f"console.error: {msg.text}")

    def _reqfailed(self, req):
        host = urlparse(req.url).hostname or ""
        if host not in FONT_HOSTS:
            self.errors.append(f"request failed: {req.url} ({req.failure})")

    def _response(self, resp):
        if resp.status >= 400:
            self.errors.append(f"HTTP {resp.status}: {resp.url}")

    def close(self):
        self.ctx.close()

    # waiting
    def state(self):
        return self.page.wait_for_function(STATE_JS, timeout=STEP_TIMEOUT).json_value()

    def advance(self, limit=80):
        """Click through dialogue until options, an overlay, or idle. Ζ10: the doctor's question at the dawn («Πότε κοιμήθηκες…») is
        answered on the way («Χτες.») unless self.auto_sleep is False (the z10 suite checks that it waits)."""
        for _ in range(limit):
            s = self.state()
            if s == "opts" and getattr(self, "auto_sleep", True) and _sleep_answer(self):
                continue
            if s == "opts" and _why_answer(self):   # Ζ9ε2: the doctor's question on the café's telephone (love2 checks it waits)
                continue
            if s != "more":
                return s
            # Ζ1: a click on the strip hurries the line; near its top-left corner, never on a choice that may just have appeared
            self.page.click("#dlg", position={"x": 6, "y": 6})
        raise TestFailure("dialogue did not end")

    def expect(self, want):
        s = self.advance()
        if s != want:
            raise TestFailure(f"expected state {want!r}, got {s!r} (dialogue: {self.dlg_text()!r})")

    def dlg_text(self):
        return self.page.inner_text("#dlg")

    # canvas renderer checks
    def check_canvas(self):
        try:
            info = self.page.wait_for_function(CANVAS_JS, timeout=STEP_TIMEOUT).json_value()
        except Exception as e:  # noqa: BLE001
            raise TestFailure(f"canvas #cv blank or not ready in scene {self.scene()!r}: {e}")
        self.painted.add(info["scene"])
        return info

    def check_depth(self, other, behind_y, front_y):
        """The hero must be drawn before `other` when his feet are at behind_y and after it at front_y."""
        for y, want_before in ((behind_y, True), (front_y, False)):
            order = self.page.evaluate("y => RND.order(y)", y)
            if other not in order or "hero" not in order:
                raise TestFailure(f"depth order missing {other!r}/hero: {order}")
            before = order.index("hero") < order.index(other)
            if before != want_before:
                raise TestFailure(f"depth sort: hero at y={y} should be {'behind' if want_before else 'in front of'} {other!r}; order {order}")

    def check_occlusion(self, occ, region, away, behind, front, setup=None, teardown=None):
        """Pixel test: with the hero's feet behind `occ`'s ground line, the occluder's pixels in `region`
        must look as if the hero were not there (`away`); with his feet in front, they must change."""
        saved = self.page.evaluate("() => [hx, hy, face]")
        if setup:
            self.page.evaluate(setup)
        self.check_depth(occ, behind[1], front[1])
        base = self.page.evaluate(PIXELS_JS, [away[0], away[1], region])
        diff = lambda px: sum(abs(a - b) for a, b in zip(base, px)) / max(1, len(px))
        d_behind = diff(self.page.evaluate(PIXELS_JS, [behind[0], behind[1], region]))
        d_front = diff(self.page.evaluate(PIXELS_JS, [front[0], front[1], region]))
        if teardown:
            self.page.evaluate(teardown)
        self.page.evaluate("([x, y, f]) => { hx = x; hy = y; face = f; place(); }", saved)
        if d_behind > 3:
            raise TestFailure(f"occlusion: hero behind {occ!r} still shows through (mean diff {d_behind:.1f})")
        if d_front < 9:  # Γ4α: Aris is now a dark ink-teal silhouette (§5.2/5.5), so he changes dark occluders less than the old teal sprite (12)
            raise TestFailure(f"occlusion: hero in front of {occ!r} is not drawn over it (mean diff {d_front:.1f})")
        print(f"  [{self.path}] occlusion {occ!r}: mean diff behind {d_behind:.1f}, in front {d_front:.1f}")
        return d_behind, d_front

    # player actions
    def hit(self, hid, expect="idle"):
        if self.state() != "idle":
            raise TestFailure(f"hotspot {hid}: UI not idle")
        loc = self.page.locator(f'#hs [data-h="{hid}"]')
        if loc.count() != 1:
            raise TestFailure(f"hotspot {hid} not present in scene {self.scene()!r}")
        loc.click()
        if expect:
            self.expect(expect)

    def use(self, item, hid, expect="idle"):
        self.page.click(f'#inv [data-k="{item}"]')
        self.page.wait_for_selector(f'#inv [data-k="{item}"].on')
        self.hit(hid, expect)

    def choose(self, text, expect="idle"):
        if self.state() != "opts":
            raise TestFailure(f"no options shown when choosing {text!r}")
        loc = self.page.locator("#opts .opt", has_text=text)
        if loc.count() != 1:
            have = self.page.locator("#opts .opt").all_inner_texts()
            raise TestFailure(f"option {text!r} not found once; options: {have}")
        loc.click()
        if expect:
            self.expect(expect)

    def scene(self):
        return self.page.inner_text("#scn")

    def go(self, hid, scene):
        self.hit(hid)
        if self.scene() != scene:
            raise TestFailure(f"after {hid} expected scene {scene!r}, got {self.scene()!r}")
        self.check_canvas()

    def keypad(self, code):
        self.page.wait_for_selector('#cu.ready[data-cu="pad"]')
        for d in code:
            self.page.click(f'#keys [data-d="{d}"]')
        self.page.click('#keys [data-d="OK"]')

    def padlock(self, code, keys=False):
        """Ε1: set the store's four wheels to `code` and pull — by the arrows/wheels (mouse) or by the keyboard."""
        pg = self.page
        pg.wait_for_selector('#cu.ready[data-cu="lock"]')
        if keys:
            pg.focus('#cu [data-w="0"]')
            for d in code:
                pg.keyboard.press(d)
            pg.keyboard.press("Enter")
            return
        for i, d in enumerate(code):
            for _ in range(10):
                v = int(pg.get_attribute(f'#cu [data-w="{i}"]', "data-v"))
                if v == int(d):
                    break
                up = (int(d) - v) % 10 <= 5
                pg.click(f'#cu [data-w{"u" if up else "d"}="{i}"]')
            else:
                raise TestFailure(f"padlock: wheel {i} never reached {d}")
        pg.click('#cu [data-pull]')

    def lens(self, keys=False, argos_first=False):
        """Ε2: in the lens close-up — pull ΑΡΓΟΣ's pin, (optionally first wind and start the lens on ΑΡΓΟΣ's own setting: every
        shutter open), set every other panel open (1 3 5 7), wind the crank three times; by mouse or by the keyboard."""
        pg = self.page
        pg.wait_for_selector('#cu.ready[data-cu="lens"]')
        def press(k, sel):
            if keys:
                pg.keyboard.press(k)
            else:
                pg.click(sel)
        if keys:
            pg.focus('#cu [data-sh="0"]')
        if not pg.evaluate("() => S.f.lensPin"):
            press("p", "#cu [data-pin]")
            pg.wait_for_function("() => S.f.lensPin === 1")
        if argos_first:
            pg.evaluate("() => { S.f.lsh = [1, 1, 1, 1, 1, 1, 1, 1]; lensShow(); }")
            for _ in range(max(1, 3 - pg.evaluate("() => S.f.wind || 0"))):
                press("k", "#cu [data-crank]")
                pg.wait_for_timeout(60)
            pg.wait_for_function("() => document.getElementById('cuSub').textContent.includes('4″')", timeout=STEP_TIMEOUT)
            pg.wait_for_selector('#cu.ready[data-cu="lens"]')
            if pg.evaluate("() => S.f.lit"):
                raise TestFailure("lens: ΑΡΓΟΣ's own setting lit the lamp")
        want = [1, 0, 1, 0, 1, 0, 1, 0]
        for i, v in enumerate(want):
            cur = pg.evaluate("i => S.f.lsh ? S.f.lsh[i] : 1", i)
            if cur != v:
                press(str(i + 1), f'#cu [data-sh="{i}"]')
        if pg.evaluate("() => S.f.lsh") != want:
            raise TestFailure(f"lens: shutters {pg.evaluate('() => S.f.lsh')} (want {want})")
        if pg.evaluate("() => S.f.wind || 0") >= 3:
            press("k", "#cu [data-crank]")
        else:
            for _ in range(3 - pg.evaluate("() => S.f.wind || 0")):
                press("k", "#cu [data-crank]")
                pg.wait_for_timeout(60)

    def climb_and_light(self, keys=False, argos_first=False, shots=False, plate=True, owned=False, stair=None):
        """Ζ7 (SCENARIO Κ4.Σ6–Κ4.Λ): from inside, the stair — the climb (Nikos counts if he came along) and «Πετρονήσα»; the lens
        (the pin held by Nikos, or wedged with the lantern's ring); ΑΡΓΟΣ's last offer at the third turn of the crank (waits) → lit (4.Λ)."""
        self.expect("idle")
        if not self.page.evaluate("() => S.f.power === 1 && !S.f.lit && S.f.k1out === 1 && CYC.id() === '4.Σ' && !S.f.beam"):
            raise TestFailure(f"lamp: the last search should be on — after the vault, the light out again (4.Σ) ({self.page.evaluate('() => [CYC.id(), S.f.mk, S.f.beam]')})")
        self.hit("stairs")
        if self.page.evaluate("() => S.f.lanDry2 === 1 && !S.f.stairLit"):   # Ζ9γ2 (Σ3): the stair's light out, the lantern dry
            how = stair_light(self, stair)
            print(f"  [{self.path}] Κ4.Σ5–Σ6: the stair dark, the lantern dry at the first step — lit again by {how!r}")
            self.hit("stairs")
        if self.scene() != "Η λυχνία" or not self.page.evaluate("() => S.f.argosLens === 1 && S.f.k4up === 1"):
            raise TestFailure(f"stair: Κ4.Σ6–Σ7 — up in the lamp room, the lens that lies ({self.scene()!r})")
        self.check_canvas()
        if shots and self.path == "clean":
            self.shoot("lamp")
        if plate:
            self.hit("plate")      # the clue (the dark path does not read it: it is a minute it does not have)
        self.hit("mech", expect="cu:lens")
        self.lens(keys=keys, argos_first=argos_first)
        self.expect("opts")        # Κ4.Σ9: ΑΡΓΟΣ's last offer
        if "Μια τελευταία πρόταση" not in self.page.inner_text("#dlg") and "Λοιπόν;" not in self.page.inner_text("#dlg"):
            raise TestFailure(f"Κ4.Σ9: the offer at the crank ({self.dlg_text()!r})")
        self.choose(OPT["owned" if owned else "turn"])
        if not self.page.evaluate("() => S.f.lit === 1 && S.f.defied === 1 && S.scene === 'lamp' && CYC.id() === '4.Λ'"):
            raise TestFailure(f"lens: not lit / not 4.Λ ({self.page.evaluate('() => [S.f.lit, S.scene, CYC.id()]')})")

    def dawn_and_report(self, prom=None, mk=None):
        """Ζ7: down from the lamp room → the dawn (4.Α); the promise (if Nikos was never found) and Markos's decision (if left open)
        asked there; with no breath the twist, the dock book and the report follow at once (5.Κ)."""
        pg = self.page
        self.hit("down", expect=None)
        pg.wait_for_function("() => CYC.id() === '4.Α'", timeout=STEP_TIMEOUT)
        s = self.advance()
        if prom:
            if s != "opts" or "Θα πεις;" not in self.dlg_text():
                raise TestFailure(f"dawn: the promise should be asked ({s}, {self.dlg_text()!r})")
            self.choose(OPT[prom], expect=None)
            s = self.advance()
        if mk:
            if s != "opts" or "Θα το πεις στο Λιμενικό;" not in self.dlg_text():
                raise TestFailure(f"dawn: Maria should ask about Markos ({s}, {self.dlg_text()!r})")
            self.choose(OPT[mk], expect=None)
        for _ in range(60):   # the twist's line, the dock book's lines (cinematics: a click a line under HOLD)
            s = self.advance()
            if s == "opts" and pg.evaluate("() => S.f.k4end === 1 && CYC.id() === '5.Κ'"):
                break
            pg.wait_for_timeout(150)
        else:
            raise TestFailure(f"dawn → 4.Τ → 5.Κ: the report never came ({pg.evaluate('() => [CYC.id(), S.f.k4end, S.f.dock]')})")
        if "Τι γράφεις;" not in self.dlg_text():
            raise TestFailure(f"5.Κ: the report ({self.dlg_text()!r})")

    def switches(self, order):
        self.page.wait_for_selector('#cu.ready[data-cu="sw"]')
        for s in order:
            self.page.click(f'#sws [data-s="{s}"]')
        self.page.wait_for_selector("#sws", state="detached")

    def has_item(self, k):
        return self.page.locator(f'#inv [data-k="{k}"]').count() == 1

    def require_item(self, k, present=True):
        if self.has_item(k) != present:
            raise TestFailure(f"inventory: {k} {'missing' if present else 'still present'}")

    # screenshots / layout
    def shoot(self, name):
        if not self.shots_on:
            return
        SHOTS.mkdir(exist_ok=True)
        orig = self.page.viewport_size
        for tag, (w, h) in SIZES.items():
            self.page.set_viewport_size({"width": w, "height": h})
            self.page.wait_for_timeout(150)
            over = self.page.evaluate(
                """() => {
                  const vw = document.documentElement.clientWidth;
                  const sw = document.documentElement.scrollWidth;
                  const stR = document.querySelector('#stage').getBoundingClientRect();
                  let worst = null;
                  for (const el of document.querySelectorAll('body *')) {
                    const r0 = el.getBoundingClientRect();
                    // the stage clips its content (overflow: clip): a B5 close-up pushes #cv/#sv in far beyond it
                    const r = el.closest('#stage') ? {width: r0.width, right: Math.min(r0.right, stR.right)} : r0;
                    if (!r.width || getComputedStyle(el).visibility === 'hidden') continue;
                    if (el.ownerSVGElement) continue;  // SVG content is clipped by its <svg>
                    if (el.closest('.grain,.ov:not(.show)')) continue;
                    if (r.right > vw + 1 && (!worst || r.right > worst.r))
                      worst = {r: Math.round(r.right), el: el.tagName + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className : '')};
                  }
                  return {vw, sw, worst};
                }"""
            )
            if over["sw"] > over["vw"] or over["worst"]:
                self.errors.append(f"horizontal overflow at {w}px on '{name}': {over}")
            self.page.screenshot(path=str(SHOTS / f"{tag}-{w}x{h}-{self.path}-{name}.png"))
        self.page.set_viewport_size(orig)

    def ending(self):
        self.page.wait_for_selector("#end.show")
        return {
            "title": self.page.inner_text("#eT"),
            "verdict": self.page.inner_text("#eV"),
            "reckoning": self.page.locator("#eR li").all_inner_texts(),
            "after": self.page.locator("#eP p").all_inner_texts(),
            "lesson": self.page.inner_text("#eL"),
            "decisions": self.page.locator("#eD li").all_inner_texts(),
            "bars": self.page.eval_on_selector_all("#eB .bar b", "els => els.map(e => e.style.width)"),
            "clock": self.page.inner_text("#clk"),
        }


# --- shared route segments -------------------------------------------------
def opening(g, shots):
    if shots and g.path == "clean":
        g.shoot("start")
    g.page.click("#bNew")
    g.page.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    if g.scene() != "Το λιμάνι":
        raise TestFailure("new game did not start in the harbour")
    g.check_canvas()
    g.check_depth("maria", 410, 440)   # Aris walks behind Kyra-Maria when further back
    g.check_depth("crate", 420, 456)   # ... and behind the crate (occluder)
    if shots and g.path == "clean":
        g.shoot("harbor")
    g.hit("maria", expect="opts")   # Ζ4: Π2 ends with «a coffee first?» — it waits
    g.choose(OPT["coffeeLater"] if g.path != "dark" else OPT["coffeeNo"])
    if g.page.evaluate("() => S.f.coffee") not in ("later", "no"):
        raise TestFailure("Π2: the coffee answer was not kept")
    g.hit("plaque")
    g.hit("crate")
    g.require_item("lantern")


def into_lighthouse_first_time(g):
    g.go("toTower", "Ο κάβος")
    g.check_depth("rock", 450, 470)    # the foreground boulder on the cape
    if g.path == "clean":
        g.shoot("tower")
    g.hit("door", expect="cu:pad")
    g.keypad("1887")
    g.expect("idle")
    if g.scene() != "Μέσα στον φάρο":
        raise TestFailure("keypad 1887 did not open the lighthouse")
    g.check_canvas()
    g.check_occlusion("barrel", [496, 401, 24, 8], away=(300, 436), behind=(508, 436), front=(508, 452))
    g.hit("log")


def k1_argos_hidden(g, shots):
    """Ζ4 — Κ1.Σ9: in cycle 1 ΑΡΓΟΣ hides — a standby screen, a polite diagnosis that blames the people, no «μηδέν» from him, no
    log, no choice; S.f.argosMet and its note; a second visit only brushes Aris off."""
    pg = g.page
    pg.evaluate("() => { window.__k1said = []; }")
    g.hit("argos", expect=None)
    pg.wait_for_selector('#cu.ready[data-cu="argos"]')
    said = []
    for _ in range(60):
        s = g.state()
        t = pg.inner_text("#txt")
        if s == "more" and (not said or said[-1] != t):
            said.append(t)
        if s != "more":
            break
        pg.click("#dlg", position={"x": 6, "y": 6})
    if s != "idle":
        raise TestFailure(f"Κ1.Σ9: the hidden console should ask nothing ({s})")
    scr = pg.evaluate("() => document.querySelector('#cuScr') ? document.querySelector('#cuScr').className : ''")
    j = " ".join(said)
    if "Διάγνωση" not in j or "Κοιμόταν" not in j or "μηδέν" in j.lower() or "Συμβάντα: 0" in j or not pg.evaluate("() => S.f.argosMet === 1 && !S.f.argosLog"):
        raise TestFailure(f"Κ1.Σ9: ΑΡΓΟΣ hidden — diagnosis, the keeper asleep, never «μηδέν», argosMet, no log ({said[-3:]}, {scr})")
    if shots:
        g.shoot("k1-argos-standby")
    g.hit("argos")
    if "δεν επιταχύνει" not in pg.inner_text("#txt") and "δεν επιταχύνει" not in g.dlg_text():
        pass   # the brush-off may already have ended — the flag is what matters
    print(f"  [{g.path}] Κ1.Σ9: ΑΡΓΟΣ hidden ({len(said)} lines, screen {scr!r})")


def visit_store(g, shots, keys=False, wrong=None):
    """Ε1: from the cape — the padlock (a wrong code first if given), the store, Markos's wall, the hatch, back out."""
    if g.page.evaluate("() => !S.f.shed"):
        g.hit("shed")              # the first touch: the padlock rattles, something breathes inside
    g.hit("shed", expect="cu:lock")
    if wrong:
        g.padlock(wrong, keys=keys)
        g.page.wait_for_function("() => document.getElementById('cuSub').classList.contains('hint')")
        if g.page.evaluate("() => S.f.storeOpen"):
            raise TestFailure(f"padlock: the wrong code {wrong} opened the store")
    g.padlock("0000", keys=keys)
    g.expect("idle")
    if g.scene() != "Η αποθήκη":
        raise TestFailure(f"padlock 0000 did not take Aris into the store (scene {g.scene()!r})")
    g.check_canvas()
    g.check_occlusion("ups", [176, 390, 24, 40], away=(420, 440), behind=(186, 440), front=(186, 468))
    if shots and g.path == "clean":
        g.shoot("store")
    g.hit("wall")
    g.hit("hatch")
    if not g.page.evaluate("() => S.f.walls === 1 && S.f.hatch === 1 && S.docs.includes('notes')"):
        raise TestFailure("store: the wall / hatch did not set S.f.walls, S.f.hatch and the notes document")
    g.go("toCape", "Ο κάβος")


def to_vault(g, shots, decision, charges=("tests", "trials", "saying", "stathis"), extra=("how", "why", "call")):
    """Ε4/Ζ5: after the call (Κ2.Τ) — the screen showed a pulse in «room B′» (S.f.vitals); out to the store, the hatch
    (advisor: ΑΡΓΟΣ advises against it and opens; restore/kill: refused / silent, the maglock's line cut at the batteries), down the
    ladder into the vault, Markos; questions, the charges (Markos's shapes — the mirror), the decision; up on the cape, the report."""
    pg = g.page
    if not pg.evaluate("() => S.f.vitals === 1 && !S.f.rep && !S.f.mk"):
        raise TestFailure(f"vault: after the call the screen should show the vitals and wait ({pg.evaluate('() => [S.f.vitals, S.f.rep, S.f.mk]')})")
    if "αποθήκη" not in pg.inner_text("#dlg") and "καταπακτή" not in pg.inner_text("#dlg"):   # Ζ3: 3.Σ's goals (§10.1)
        raise TestFailure(f"vault: the goal does not point to the store ({pg.inner_text('#dlg')!r})")
    g.go("out", "Ο κάβος")
    g.go("shed", "Η αποθήκη")
    mode = pg.evaluate("() => S.f.argos")
    if mode == "advisor":
        g.hit("hatch")   # Ζ6: Κ3.Σ2 → the hatch opens → Κ3.Σ5 (thirteen steps); Markos waits for Aris to come up to the glass
        if not pg.evaluate("() => S.f.hatchOpen === 1 && !S.f.hatchCut"):
            raise TestFailure("vault (advisor): ΑΡΓΟΣ should open the hatch himself")
    else:
        g.hit("hatch")
        if not pg.evaluate("() => S.f.hatchUps === 1 && !S.f.hatchOpen"):
            raise TestFailure(f"vault ({mode}): the hatch should stay shut and point to the batteries")
        g.hit("ups")   # Ζ9γ2 (Σ2): not with bare hands
        if not pg.evaluate("() => S.f.upsNo === 1 && !S.f.hatchOpen"):
            raise TestFailure(f"vault ({mode}): «Β-1» should be refused with bare hands (S.f.upsNo)")
        if not pg.evaluate("() => has('pliers')"):
            raise TestFailure(f"vault ({mode}): the path should carry the pliers from the drawer under the panel")
        g.hit("wall")   # the tape «ΜΗΝ ΑΓΓΙΖΕΤΕ — ΜΑΘΑΙΝΕΙ» off Markos's wall
        if not pg.evaluate("() => has('tape') && S.f.tapeFrom === 'wall'"):
            raise TestFailure(f"vault ({mode}): Markos's tape off the wall")
        wrap_pliers(g, "drag")
        g.use("pliersW", "ups")
        if not pg.evaluate("() => S.f.hatchOpen === 1 && S.f.hatchCut === 1 && !has('pliersW')"):
            raise TestFailure(f"vault ({mode}): cutting «Β-1» at the batteries did not open the hatch")
        k = pg.evaluate("() => document.querySelector('#hs [data-h=\"hatch\"]').dataset.k2")
        if k != "exit":
            raise TestFailure(f"vault ({mode}): the open hatch is not an exit ({k})")
        if shots and g.path == "dark":
            g.shoot("store-hatch-open")
        g.hit("hatch")
    if g.scene() != "Η αίθουσα Β′" or not pg.evaluate("() => S.f.vaultIn === 1 && !S.f.mSeenA"):
        raise TestFailure(f"vault: not in the vault after the hatch / walked to the glass ({g.scene()!r})")
    g.check_canvas()
    if shots:
        g.shoot("vault")
    g.hit("markos", expect="opts")   # Ζ6: Κ3.Σ6 «Ζωντανός» → Κ3.Λ «Υπάρχει τρόπος» (3.Λ) → the breath's topics (3.Α)
    if not pg.evaluate("() => S.f.mSeen === 1 && S.f.mHope === 1 && CYC.id() === '3.Α'"):
        raise TestFailure(f"vault: Κ3.Σ6 → Κ3.Λ → 3.Α ({pg.evaluate('() => [S.f.mSeen, S.f.mHope, CYC.id()]')})")
    for k in extra:
        g.choose(MKQ[k], expect="opts")
    if charges:
        g.choose(MKQ["judge"], expect="opts")
        for k in charges:
            g.choose(MKQ[k], expect="opts")
        if len(charges) < 4:
            g.choose(MKQ["enough"], expect="opts")
    q = pg.evaluate("() => S.f.mq")
    bad = {k: q.get(k) for k in charges if q.get(k) != MK_SHAPES[k]}
    if bad:
        raise TestFailure(f"vault: Markos's answers {bad} (want {MK_SHAPES})")
    g.choose(MKQ["decide"], expect="opts")
    if shots and g.path == "clean":
        g.shoot("vault-decide")
    g.choose(MKQ[decision], expect="idle")   # Ζ6: up on the cape → Κ3.Τ (the light out, Nikos's «voice», Maria's call) → 4.Σ
    if pg.evaluate("() => S.f.mk") != decision or g.scene() != "Ο κάβος":
        raise TestFailure(f"vault: decision {decision!r} not taken / not back on the cape ({pg.evaluate('() => S.f.mk')}, {g.scene()!r})")
    if pg.evaluate("() => CYC.id()") != "4.Σ" or "Ο Νίκος λείπει" not in pg.inner_text("#dlg") or not pg.evaluate("() => S.f.k3out === 1 && S.f.nMsg === 1 && !beamOn()"):
        raise TestFailure(f"vault: after the decision Κ3.Τ — the light out, Nikos missing, 4.Σ ({pg.evaluate('() => CYC.id()')}, {pg.inner_text('#dlg')!r})")
    if g.path == "clean":
        g.hit("edge")   # Ζ7 (Κ4.Σ1): the yellow light on the beach
        if not pg.evaluate("() => S.f.nSeen === 1"):
            raise TestFailure("Κ4.Σ1: the cape's rail should show the yellow light")


def k4_beach(g, prom, cliff=False, cafe=False):
    """Ζ7 — Κ4.Σ2–Σ4 from the cape: (the cliff's bait,) down to the beach, Nikos on the rock, his truth, the promise; back up and in.
    Ζ8α: cafe=True looks into the café on the way (its couch empty now: the boy is gone) — every scene's canvas gets verified."""
    pg = g.page
    if cliff:
        g.hit("cliff")
        if not pg.evaluate("() => S.f.cliff === 1 && S.f.lure === 'run'"):
            raise TestFailure("Κ4.Σ2: the cliff's bait (S.f.cliff, S.f.lure 'run')")
    g.go("toHarbor", "Το λιμάνι")
    if cafe:
        look_into_cafe(g)
    g.hit("toBeach", expect=None)
    pg.wait_for_function("() => S.scene === 'beach' && S.f.nRock === 1", timeout=STEP_TIMEOUT)
    g.expect("opts")
    if "Θα πεις;" not in g.dlg_text() or not pg.evaluate("() => S.f.nFound === 1"):
        raise TestFailure(f"Κ4.Σ3–Σ4: Nikos found, the promise asked ({g.dlg_text()!r})")
    g.choose(OPT[prom])
    if not cliff and pg.evaluate("() => S.f.lure") != "refuse":
        raise TestFailure("Κ4.Σ3: the beach without the cliff — S.f.lure 'refuse'")
    g.go("toHarbor2", "Το λιμάνι")
    g.go("toTower", "Ο κάβος")


def look_into_cafe(g):
    """Ζ8α: from the harbour into the café and out again (4.Σ: the couch empty — Nikos gone; Maria out on the quay)."""
    g.go("cafeDoor", "Το καφενείο")
    if g.page.evaluate("() => SC.cafe.npc().some(n => n.id === 'nikos' || n.id === 'maria')"):
        raise TestFailure("Ζ8α: in the last search the café is empty — Nikos gone, Maria counting on the quay")
    g.go("out", "Το λιμάνι")


def k2_search(g, shots, photo=True, bribe=False, decision="advisor"):
    """Ζ5 — Κ2.Σ: the console awake (the log, photographed or asked about), the creator, the store's racks (the thick cable to the grey
    box), «Markos» on the phone at the next change of scene (the bribe), the tree's «Βρήκα πού ζεις» → the decision (Κ2.Λ) — with no
    breath (__FAROS_BREATH = 0) Κ2.Τ follows at once: Stathis's voice, the three «ΣΥΝΘΕΤΙΚΕΣ» voices and the vitals."""
    pg = g.page
    if pg.evaluate("() => CYC.id()") != "2.Σ" or g.scene() != "Μέσα στον φάρο":
        raise TestFailure(f"Κ2: the switches' twist should leave the night in 2.Σ, inside ({pg.evaluate('() => CYC.id()')}, {g.scene()!r})")
    g.hit("argos", expect="opts")      # Κ2.Σ1: the log, «Τι κάνεις;» waits
    if shots and g.path == "clean":
        g.shoot("mid-argos")
    g.choose(OPT["photo"] if photo else OPT["whyLie"])
    g.require_item("photo", present=photo)
    g.hit("argos")                     # Κ2.Σ2: the creator
    if not pg.evaluate("() => S.f.argosLog === 1 && S.f.creator === 1"):
        raise TestFailure("Κ2.Σ1–Σ2: the log and the creator")
    g.go("out", "Ο κάβος")
    g.go("shed", "Η αποθήκη")
    g.hit("racks")                     # Κ2.Σ7
    g.hit("toCape", expect=None)
    pg.wait_for_function("() => S.f.k2call === 1", timeout=STEP_TIMEOUT)   # Κ2.Σ13: the call at the change of scene
    g.expect("opts")
    if g.scene() != "Ο κάβος":
        raise TestFailure(f"Κ2.Σ13: not on the cape ({g.scene()!r})")
    g.choose(OPT["bribeYes"] if bribe else OPT["bribeNo"])
    g.go("door", "Μέσα στον φάρο")
    g.hit("argos", expect="opts")      # Κ2.Σ3: the tree, with «Βρήκα πού ζεις.»
    g.choose(OPT["found"], expect="opts")
    g.choose(OPT[decision])            # Κ2.Λ → (no breath) Κ2.Τ → the screen → 3.Σ
    if not pg.evaluate("() => S.f.k2lit === 1 && S.f.stCall === 1 && S.f.vitals === 1 && CYC.id() === '3.Σ' && !S.f.lit"):
        raise TestFailure(f"Κ2: decision → light → call → vitals ({pg.evaluate('() => [S.f.k2lit, S.f.stCall, S.f.vitals, CYC.id(), S.f.lit]')})")


def to_beach(g, from_cape=False):
    if not from_cape:
        g.go("out", "Ο κάβος")
    g.go("toHarbor", "Το λιμάνι")
    g.go("toBeach", "Η παραλία")
    # the keel-up rowboat on the beach hides Aris's legs only when he stands behind it
    g.check_occlusion("hull", [642, 404, 30, 26], away=(300, 428), behind=(656, 428), front=(656, 452))


def back_inside(g):
    g.go("out2", "Η παραλία")
    g.go("toHarbor2", "Το λιμάνι")
    g.go("toTower", "Ο κάβος")
    g.go("door", "Μέσα στον φάρο")


def path_clean(g, shots, late=False):
    opening(g, shots)
    # Ζ8β: Κ1.Σ3 — out along the breakwater to the «Γαλήνη», the two screw holes on her wheelhouse roof
    g.go("toRocks", "Τα βράχια")
    if shots:
        g.shoot("rocks")
    g.hit("roof")
    if not g.page.evaluate("() => S.f.rocks === 1"):
        raise TestFailure("Κ1.Σ3: the roof of the «Γαλήνη» did not give its clue (S.f.rocks)")
    g.go("toHarbor", "Το λιμάνι")
    into_lighthouse_first_time(g)
    g.hit("barrel")                    # Ζ9γ1: Stathis's drum — the tin of paraffin (the second source of oil)
    k1_argos_hidden(g, shots)          # Ζ4: Κ1.Σ9 — the grey box in standby (the log and the photo choice are cycle 2's)
    g.go("out", "Ο κάβος")
    visit_store(g, shots)          # Ε1: the padlock by mouse, the store, Markos's wall
    to_beach(g, from_cape=True)
    g.hit("bag", expect="opts")
    g.choose(OPT["bagKeep"])
    g.require_item("bag")
    cave_dry(g)                        # Ζ9γ1: the lantern dies at the cave's mouth …
    fill_lantern(g, "keys" if late else "click")   # … the tin onto it in the satchel («Χρήση με…»: a click, or the keyboard)
    g.use("lantern", "cave", expect="opts")
    if g.scene() != "Η σπηλιά":
        raise TestFailure("lantern did not take Aris into the cave")
    g.check_canvas()
    g.check_depth("nikos", 430, 460)
    # the stalagmite; the lantern darkness follows Aris, so it is switched off while the pixels are compared
    g.check_occlusion("pillar", [656, 408, 22, 24], away=(250, 428), behind=(666, 428), front=(666, 456),
                      setup="() => { SC.cave.lantern = false; }", teardown="() => { SC.cave.lantern = true; }")
    if shots:
        g.shoot("mid-cave")
    g.require_item("fuse")             # Ζ4: Κ1.Σ11 — the fuse at the end of his lines, then his question waits
    g.choose(OPT["n1Know"])
    if g.page.evaluate("() => [S.f.n1, S.f.prom || null]") != ["know", None]:
        raise TestFailure("Κ1.Σ11: Nikos's question (S.f.n1) — and no promise here (S.f.prom)")
    g.use("bag", "lef")
    g.require_item("bag", present=False)
    back_inside(g)
    g.use("fuse", "box", expect="cu:sw")   # Ζ4: Κ1.Σ14 — the fuse, then the switches (the lure moved to the stair)
    g.switches(["Β", "Γ", "Α"])
    g.expect("idle")
    k2_search(g, shots, photo=True, decision="advisor")   # Ζ5: cycle 2 — the log photographed, the call refused, advisor
    if not late:   # Ζ9γ2 (Σ4): the photos beside the logbook — «Δύο φορές 22:40» in the folder
        pg = g.page
        _bag_open(pg)
        pg.click('#bagGrid [data-bi="photo"]')
        pg.click('#bagDet [data-ba="comb"]')
        pg.click('#bagDet [data-ct="d:log"]')
        pg.wait_for_selector("#bagSay.ok")
        if not pg.evaluate("() => S.f.linkLog === 1 && S.docs.includes('twice')"):
            raise TestFailure("Σ4: photo + log should put «Δύο φορές 22:40» in the folder")
        _bag_close(pg)
        g.expect("idle")
    if late:
        to_vault(g, shots, "free", charges=("tests", "stathis"), extra=("how",))
        # Ζ5/Ζ7: 03:40 belongs only to the last search (4.Σ: after the vault); before it the clock has soft limits
        # and never reaches the boat. So the stalling is here: out to the cape and back in (1′ the exit + 3′ the walk) until the 03:40
        # boat hits the rocks; the hit that crosses it tells of the wreck (lateCheck).
        if g.page.evaluate("() => CYC.id()") != "4.Σ":
            raise TestFailure(f"late: after the vault the night should be in 4.Σ ({g.page.evaluate('() => CYC.id()')})")
        g.go("toHarbor", "Το λιμάνι")   # Ζ8α: a look into the empty café on the way
        look_into_cafe(g)
        g.go("toTower", "Ο κάβος")
        g.go("door", "Μέσα στον φάρο")
        for _ in range(120):
            if g.page.evaluate("() => S.f.late === 2"):   # past 03:40 and the wreck told (a walk's tick may cross it first)
                break
            g.hit("out" if g.scene() == "Μέσα στον φάρο" else "door")
        else:
            raise TestFailure("clock never passed 03:40")
        if g.scene() != "Μέσα στον φάρο":
            g.go("door", "Μέσα στον φάρο")
    else:
        to_vault(g, shots, "confess")
        k4_beach(g, "promHonest", cafe=True)   # Ζ7: the beach, Nikos, the honest promise — he comes along and holds the pin (Ζ8α: past the café)
        g.go("door", "Μέσα στον φάρο")
    g.climb_and_light(shots=shots, owned=not late)   # Ζ7: the climb, the lens by mouse, ΑΡΓΟΣ's last offer → 4.Λ
    g.dawn_and_report(prom="promHonest" if late else None)   # Ζ7: the dawn (late: Nikos never found — the promise asked there)
    if g.painted != ALL_SCENES:
        raise TestFailure(f"canvas not verified in scenes {sorted(ALL_SCENES - g.painted)}")
    if not late:   # Ζ9γ2 (Σ4): the proof for Stathis pinned first; the sheet asks again without «asleep»
        g.choose(OPT["repStathis"], expect="opts")
        o = g.page.locator("#opts .opt").all_inner_texts()
        if any("Ανθρώπινο λάθος" in x or "Για τον Στάθη" in x for x in o) or not g.page.evaluate("() => S.f.repSt === 1"):
            raise TestFailure(f"Κ.1: after the proof for Stathis, no «asleep» and no second pin ({o})")
    g.choose(OPT["repTruth"], expect=None)
    if late:
        g.expect("opts")
        g.choose(OPT["lateJustify"], expect="opts")
        g.choose(OPT["handYes"], expect=None)
    else:   # the conscience asks about Stathis — one answer; a clean night stays clean
        g.expect("opts")
        if "Κι ο Στάθης;" not in g.dlg_text():
            raise TestFailure(f"Κ.2: the conscience's question about Stathis ({g.dlg_text()!r})")
        g.choose(OPT["shown"], expect=None)
    g.expect("ov:end")


def path_dark(g, shots):
    # Γ5 (Γ5α2 note 4): this route holds the governor, so the real judgement is exercised with WebGL on (SwiftShader)
    g.page.evaluate("() => GLX.debug({gov: false})")
    opening(g, shots)
    into_lighthouse_first_time(g)
    g.hit("drawer")                    # Ζ9γ2 (Σ2): Stathis's drawer under the panel — the pliers, bare steel
    g.require_item("pliers")
    k1_argos_hidden(g, False)
    g.go("out", "Ο κάβος")
    visit_store(g, shots, keys=True, wrong="1887")   # Ε1: the keyboard, Stathis's code refused first
    to_beach(g, from_cape=True)
    if shots:
        g.shoot("mid-beach")
    g.hit("bag", expect="opts")
    g.choose(OPT["bagSteal"])
    cave_dry(g)                        # Ζ9γ1: dry at the mouth — back to Maria for her tin, a mouse drag in the satchel
    g.go("toHarbor2", "Το λιμάνι")
    g.hit("maria")
    g.require_item("oil")
    g.go("toBeach", "Η παραλία")
    fill_lantern(g, "drag")
    g.use("lantern", "cave", expect="opts")
    g.check_canvas()
    g.choose(OPT["n1Tonight"])
    g.use("bag", "lef", expect="opts")
    g.choose(OPT["lieSea"])
    back_inside(g)
    g.use("fuse", "box", expect="cu:sw")
    g.switches(["Β", "Γ", "Α"])
    g.expect("idle")
    k2_search(g, shots, photo=False, bribe=True, decision="restore")   # Ζ5: asked instead of photographed; the bribe; restored
    to_vault(g, shots, "leave", charges=("stathis",), extra=())   # Ε4: restored — ΑΡΓΟΣ refuses and lies, Aris cuts the line himself; leaves Markos
    g.hit("cliff")   # Ζ7 — Κ4.Σ2: the bait taken (six minutes); the beach never visited — Nikos is found only at the dawn
    g.go("door", "Μέσα στον φάρο")
    g.climb_and_light(keys=True, argos_first=True, plate=False, stair="drum")   # Ζ9γ2: the stair lit at the drum's tap; Ε2: the keyboard, ΑΡΓΟΣ's own setting tried first; Ζ7: alone, the lantern's ring
    if not g.page.evaluate("() => S.f.hook === 1 && S.f.cliff === 1 && S.f.lure === 'run'"):
        raise TestFailure("dark: the cliff's bait and the lantern's ring (S.f.hook)")
    g.dawn_and_report(prom="promHarsh")
    g.choose(OPT["repWeather"], expect=None)
    # The reckoning: deny every wrong.
    judged = False
    for _ in range(20):
        s = g.advance()
        if s == "ov:end":
            break
        if s != "opts":
            raise TestFailure(f"reckoning: unexpected state {s!r}")
        if not judged and g.page.evaluate("() => document.getElementById('stage').classList.contains('judge')"):
            judged = True
            g.page.wait_for_timeout(1500)
            j = g.page.evaluate("() => ({gl: GLX.on, q: GLX.quality, w: GLX.warp, who: document.getElementById('dlg').dataset.who, smp: GLX.sample()})")
            if not (j["gl"] and j["w"] > .3 and j["who"] == "conscience" and j["smp"] and j["smp"]["mean"] > 1):
                raise TestFailure(f"reckoning: the judgement is not rendered through WebGL with its warp ({j})")
            print(f"  [dark] judgement through WebGL ({j['q']}): warp {j['w']:.2f}, GL mean {j['smp']['mean']:.1f}")
            if shots:
                g.page.screenshot(path=str(SHOTS / "dark-judgement-gl-1280.png"))
        texts = g.page.locator("#opts .opt").all_inner_texts()
        deny = [t for t in texts if t in DENY]
        if len(deny) != 1:
            raise TestFailure(f"reckoning: no single deny option in {texts}")
        g.choose(deny[0], expect=None)
    else:
        raise TestFailure("reckoning never ended")


PATHS = {
    "clean": lambda g, s: path_clean(g, s),
    "dark": path_dark,
    "late": lambda g, s: path_clean(g, s, late=True),
}


def spawn_points():
    """Every goto(scene, x, y) in the game code (scene changes and the new-game start), grouped by scene."""
    pts = {}
    for f in ("js/art.js", "js/story.js", "js/engine.js"):
        for sc, x, y in re.findall(r"goto\('(\w+)',\s*(\d+),\s*(\d+)\)", (ROOT / f).read_text(encoding="utf-8")):
            pts.setdefault(sc, [])
            if [int(x), int(y)] not in pts[sc]:
                pts[sc].append([int(x), int(y)])
    return pts


def check_nav(g):
    """Walk mesh + pathfinding (js/path.js) in every scene: reachability of all `at`/spawn points, paths around
    every obstacle band, and one live walk across an obstacle per scene through the real game loop."""
    g.page.click("#bNew")
    g.page.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    spawns = spawn_points()
    missing = ALL_SCENES - set(spawns)
    if missing:
        raise TestFailure(f"nav: no spawn point found for scenes {sorted(missing)}")
    problems = []
    for sc in ["harbor", "tower", "inside", "beach", "cave", "store", "lamp", "vault", "cafe", "rocks", "home"]:   # Ζ11α: + home
        first = spawns[sc][0]
        g.page.evaluate("([sc, x, y]) => { busy = false; goto(sc, x, y); }", [sc, first[0], first[1]])
        g.check_canvas()
        g.page.wait_for_function("() => RND.ready()")
        g.page.wait_for_timeout(120)  # occluder sprites rasterised (feetCovered reads their alpha)
        info = g.page.evaluate(NAV_JS, [sc, spawns[sc]])
        problems += [f"{sc}: {b}" for b in info["bad"]]
        walked = None
        for c in info["crossings"]:
            r = g.page.evaluate(WALK_JS, [sc, c["a"], c["b"]])
            ok = (abs(r["end"][0] - c["b"][0]) < .5 and abs(r["end"][1] - c["b"][1]) < .5
                  and r["fired"] == 1 and r["plan"] > 2 and not r["hit"] and not r["walking"])
            if not ok:
                problems.append(f"{sc}: live walk across {c['id']} {c['a']} -> {c['b']} failed: {r}")
            walked = walked or (c["id"], r["plan"], r["frames"])
        print(f"  [nav] {sc}: {info['holes']} obstacles, {info['nodes']} graph nodes, "
              f"{len(spawns[sc])} spawns; crossings {[(c['id'], c['n']) for c in info['crossings']]}; live walk {walked}")
        if g.shots_on:
            g.page.evaluate("() => { NAV.debug = true; }")
            g.page.wait_for_timeout(80)
            SHOTS.mkdir(exist_ok=True)
            g.page.locator("#cv").screenshot(path=str(SHOTS / f"nav-{sc}.png"))
            g.page.evaluate("() => { NAV.debug = false; }")
    if problems:
        raise TestFailure("walk mesh:\n        " + "\n        ".join(problems))


def run_nav(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "nav"
    t0 = time.time()
    result = {"label": label, "path": "nav", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_nav(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


# --- context cursor (B2) ----------------------------------------------------
SVG_TO_CLIENT_JS = """([x, y]) => { const m = sv.getScreenCTM(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }"""
CUR_JS = """() => { const st = document.getElementById('stage'), cl = document.getElementById('cl');
  return {cur: st.dataset.cur || '', label: cl.classList.contains('on') ? cl.textContent : '',
          css: sv.style.cursor || '', shown: getComputedStyle(cl).display !== 'none'}; }"""


def check_cursor(g):
    """Syberia-style context cursor: hover (mouse, 1280x800) over ground, the sky and one hotspot of each kind;
    the cursor kind (#stage[data-cur]), the SVG cursor image and the name label must follow. Double-click on an
    exit changes scene at once; double-click on the ground runs; a single click still walks."""
    g.page.click("#bNew")
    g.page.wait_for_selector("#start", state="hidden")
    g.expect("idle")

    def hover_xy(x, y, want, label=None, what=""):
        cx, cy = g.page.evaluate(SVG_TO_CLIENT_JS, [x, y])
        g.page.mouse.move(cx - 3, cy - 2)
        g.page.mouse.move(cx, cy)
        try:
            g.page.wait_for_function("w => (document.getElementById('stage').dataset.cur || '') === w", arg=want, timeout=3000)
        except Exception:  # noqa: BLE001
            raise TestFailure(f"cursor over {what or (x, y)}: expected {want!r}, got {g.page.evaluate(CUR_JS)}")
        c = g.page.evaluate(CUR_JS)
        if label is not None and c["label"] != label:
            raise TestFailure(f"cursor label over {what or (x, y)}: expected {label!r}, got {c['label']!r}")
        if want not in ("none",) and not c["css"].startswith("url("):
            raise TestFailure(f"cursor over {what}: no custom SVG cursor ({c['css'][:40]!r})")
        if label and not c["shown"]:
            raise TestFailure(f"cursor label over {what} not displayed")
        return c

    def hover_hs(hid, want, label=None, dirn=None):
        loc = g.page.locator(f'#hs [data-h="{hid}"]')
        if loc.get_attribute("data-k2") != (want if want != "item" else loc.get_attribute("data-k2")):
            raise TestFailure(f"hotspot {hid}: data-k2={loc.get_attribute('data-k2')!r}, expected {want!r}")
        if dirn and loc.get_attribute("data-dir") != dirn:
            raise TestFailure(f"exit {hid}: arrow {loc.get_attribute('data-dir')!r}, expected {dirn!r}")
        b = loc.bounding_box()
        g.page.mouse.move(b["x"] + b["width"] / 2 - 3, b["y"] + b["height"] / 2 - 2)
        g.page.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
        try:
            g.page.wait_for_function("w => (document.getElementById('stage').dataset.cur || '') === w", arg=want, timeout=3000)
        except Exception:  # noqa: BLE001
            raise TestFailure(f"cursor over hotspot {hid}: expected {want!r}, got {g.page.evaluate(CUR_JS)}")
        c = g.page.evaluate(CUR_JS)
        if label is not None and c["label"] != label:
            raise TestFailure(f"label over {hid}: expected {label!r}, got {c['label']!r}")
        if not c["css"].startswith("url(") or not c["shown"]:
            raise TestFailure(f"hotspot {hid}: custom cursor/label missing {c}")
        return c

    seen = {}
    # harbour: ground, sky, NPC, sign, pickup, exits both ways
    seen["walk"] = hover_xy(330, 470, "walk", "", "harbour ground")
    seen["none"] = hover_xy(400, 60, "none", "", "the sky (outside the walk area)")
    seen["talk"] = hover_hs("maria", "talk", "Κυρα-Μαρία")
    seen["look"] = hover_hs("plaque", "look", "Μνημείο")
    seen["take"] = hover_hs("crate", "take", "Κιβώτιο")
    hover_hs("toBeach", "exit", "Προς την παραλία", "L")
    seen["exit"] = hover_hs("toTower", "exit", "Προς τον φάρο", "R")
    # pick the lantern up, hold it: the cursor becomes the item and the label says what it is used on
    g.hit("crate")
    g.require_item("lantern")
    g.page.click('#inv [data-k="lantern"]')
    g.page.wait_for_selector('#inv [data-k="lantern"].on')
    seen["item"] = hover_hs("boat", "item", "Χρήση: Φανάρι σε Η «Γαλήνη»")
    g.page.click('#inv [data-k="lantern"]')
    g.page.wait_for_selector('#inv [data-k="lantern"]:not(.on)')
    # Ζ1: a talk no longer holds the player — while a line is on screen the cursor still names what is under it
    g.hit("far", expect=None)
    hover_hs_none = g.page.evaluate(SVG_TO_CLIENT_JS, [690, 190])
    g.page.mouse.move(hover_hs_none[0] + 2, hover_hs_none[1])
    if g.state() != "more":
        raise TestFailure("cursor: the lighthouse's line should be on screen")
    g.page.wait_for_function("() => (document.getElementById('stage').dataset.cur || 'none') !== 'none'", timeout=3000)
    if not g.page.evaluate(CUR_JS)["shown"]:
        raise TestFailure("cursor: during a line the label should still name the hotspot under the pointer (Ζ1)")
    g.expect("idle")
    # double-click on the ground: the walk started by the first click goes on, now running
    cx, cy = g.page.evaluate(SVG_TO_CLIENT_JS, [140, 468])
    g.page.mouse.dblclick(cx, cy)
    r = g.page.evaluate("() => [moving, running, document.querySelector('#hero.walking') !== null]")
    if r != [True, True, True]:
        raise TestFailure(f"double click on ground: expected a run (moving, running, animated), got {r}")
    g.page.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)
    if g.page.evaluate("() => running"):
        raise TestFailure("run flag not cleared at the end of the walk")
    # a single click on the ground still walks at once, at walking pace
    cx, cy = g.page.evaluate(SVG_TO_CLIENT_JS, [330, 470])
    g.page.mouse.click(cx, cy)
    r = g.page.evaluate("() => [moving, running]")
    if r != [True, False]:
        raise TestFailure(f"single click on ground: expected walking (moving, not running), got {r}")
    g.page.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)
    # double-click on an exit: the scene changes at once (from x 330 the walk would take ~2.2 s, a run ~1.1 s)
    b = g.page.locator('#hs [data-h="toTower"]').bounding_box()
    t0 = time.time()
    g.page.mouse.dblclick(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
    try:
        g.page.wait_for_function("() => document.getElementById('scn').textContent === 'Ο κάβος'", timeout=800)
    except Exception:  # noqa: BLE001
        raise TestFailure(f"double click on exit toTower did not change scene at once (scene {g.scene()!r})")
    dt = time.time() - t0
    g.expect("idle")
    g.check_canvas()
    seen["use"] = hover_hs("door", "use", "Πόρτα με κωδικό")
    hover_hs("toHarbor", "exit", "Προς το λιμάνι", "L")
    # touch: no custom cursor or label
    g.page.evaluate("""() => sv.dispatchEvent(new PointerEvent('pointerdown', {pointerType: 'touch', bubbles: true}))""")
    c = g.page.evaluate(CUR_JS)
    if c["cur"] or c["shown"] or c["css"]:
        raise TestFailure(f"touch should clear the custom cursor/label, got {c}")
    print(f"  [cursor] kinds {sorted(seen)}; dblclick exit -> 'Ο κάβος' in {dt:.2f}s; run flag ok")
    if g.shots_on:
        hover_hs("door", "use")
        SHOTS.mkdir(exist_ok=True)
        g.page.screenshot(path=str(SHOTS / "cursor-door.png"))
    # reviewer note 5: an exit whose go() does NOT change scene (the cave mouth before the first visit only makes Aris
    # speak) is a plain run on double-click, never an instant jump
    g.page.wait_for_timeout(1300)  # let the synthetic touch above age out (touch suppresses mouse clicks for a moment)
    g.go("toHarbor", "Το λιμάνι")
    g.go("toBeach", "Η παραλία")
    if g.page.locator('#hs [data-h="cave"]').get_attribute("data-sc") != "0":
        raise TestFailure("cave mouth before the first visit should be marked data-sc=0 (not scene-changing)")
    b = g.page.locator('#hs [data-h="cave"]').bounding_box()
    g.page.mouse.dblclick(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
    r = g.page.evaluate("() => [moving, running, busy, document.getElementById('scn').textContent]")
    if r != [True, True, False, "Η παραλία"]:
        raise TestFailure(f"double click on the unvisited cave: expected a run on the beach (moving, running, not busy), got {r}")
    g.expect("idle")  # caveGo(): Aris says it is pitch dark, on arrival
    if g.scene() != "Η παραλία" or g.page.evaluate("() => !!S.f.cave"):
        raise TestFailure(f"double click on the unvisited cave changed scene/flags ({g.scene()!r})")
    print("  [cursor] note 5: dblclick on the unvisited cave = run, no jump")


def run_cursor(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "cursor"
    t0 = time.time()
    result = {"label": label, "path": "cursor", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_cursor(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-cursor.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


TOUCH_CTX = {"viewport": {"width": 390, "height": 844}, "device_scale_factor": 2, "has_touch": True, "is_mobile": True}


def check_touch(g):
    """B3 on a phone (390x844, touch): tap = primary action; long press on a hotspot = action ring (>=2 buttons) whose
    «Εξέτασε» says a short line without touching S.f / S.inv / S.eth / S.t; long press on a pure look hotspot examines at
    once; long press on the ground shows every hotspot name; tap outside closes the ring; double tap = run / exit jump
    (only through scene-changing exits). Touches are real CDP touch events (pointerType 'touch' + browser click)."""
    cdp = g.ctx.new_cdp_session(g.page)
    pg = g.page

    def touch(kind, x, y):
        pts = [] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1}]
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": pts})

    def svg_xy(x, y):
        return pg.evaluate(SVG_TO_CLIENT_JS, [x, y])

    def hs_xy(hid):
        b = pg.locator(f'#hs [data-h="{hid}"]').bounding_box()
        if not b:
            raise TestFailure(f"touch: hotspot {hid} not on screen in {g.scene()!r}")
        return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2

    def tap(x, y):
        touch("touchStart", x, y)
        pg.wait_for_timeout(60)
        touch("touchEnd", x, y)
        pg.wait_for_timeout(40)

    def press(x, y, ms=700):
        touch("touchStart", x, y)
        pg.wait_for_timeout(ms)
        touch("touchEnd", x, y)
        pg.wait_for_timeout(120)

    def dtap(x, y):
        # the two taps back to back (four CDP touch events, no page round trips in between): under headless WebGL load a
        # wait_for_timeout between them could push the 2nd pointerup past DTAP (380 ms) and make the check flaky
        for kind in ("touchStart", "touchEnd", "touchStart", "touchEnd"):
            touch(kind, x, y)
        pg.wait_for_timeout(40)

    def snap():
        return pg.evaluate("() => JSON.stringify([S.f, S.inv, S.eth, S.t, S.notes, S.log])")

    def settle():
        pg.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)
        pg.wait_for_timeout(450)  # let DTAP / the click-suppression window pass so the next tap is a fresh tap

    pg.locator("#bNew").tap()
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    settle()
    if pg.evaluate("() => getComputedStyle(document.getElementById('cl')).display") != "none":
        raise TestFailure("touch: the cursor label #cl is visible on a touch screen")

    # 1. tap = primary action: the crate gives the lantern
    tap(*hs_xy("crate"))
    g.expect("idle")
    g.require_item("lantern")
    settle()

    # 2. long press on a talk hotspot = ring with «Εξέτασε» + «Μίλα»; «Εξέτασε» says a line and changes nothing
    before = snap()
    press(*hs_xy("maria"))
    pg.wait_for_selector("#ring.on .ra", timeout=3000)
    labels = pg.locator("#ring .ra small").all_inner_texts()
    title = pg.inner_text("#ring .rt")
    if len(labels) < 2 or labels[0] != "Εξέτασε" or "Μίλα" not in labels or title != "Κυρα-Μαρία":
        raise TestFailure(f"touch: ring over maria wrong: {labels} / {title!r}")
    if pg.evaluate("() => busy || moving"):
        raise TestFailure("touch: the long press itself started an action")
    small = pg.evaluate("() => [...document.querySelectorAll('#ring .ra')].map(b => Math.min(b.offsetWidth, b.offsetHeight))")
    if min(small) < 44:
        raise TestFailure(f"touch: ring buttons smaller than 44px: {small}")
    pg.wait_for_timeout(350)  # entry animation (buttons scale in): measure them once they are still
    bx = pg.locator('#ring .ra[data-a="ex"]').bounding_box()
    tap(bx["x"] + bx["width"] / 2, bx["y"] + bx["height"] / 2)
    if pg.locator("#ring.on").count():
        raise TestFailure("touch: ring still open after «Εξέτασε»")
    want = pg.evaluate("() => SC.harbor.hs().find(h => h.id === 'maria').ex")
    pg.wait_for_function("w => document.getElementById('txt').textContent === w", arg=want, timeout=STEP_TIMEOUT)
    g.expect("idle")
    if snap() != before:
        raise TestFailure("touch: «Εξέτασε» changed story state (S.f/S.inv/S.eth/S.t/notes/log)")
    settle()

    # 3. long press on a pure look hotspot (the memorial) examines at once — and does not carve «Λ. Μ.» (no story look)
    before = snap()
    press(*hs_xy("plaque"))
    if pg.locator("#ring.on").count():
        raise TestFailure("touch: a pure look hotspot opened a ring")
    want = pg.evaluate("() => SC.harbor.hs().find(h => h.id === 'plaque').ex")
    pg.wait_for_function("w => document.getElementById('txt').textContent === w", arg=want, timeout=STEP_TIMEOUT)
    g.expect("idle")
    if snap() != before:
        raise TestFailure("touch: examining the memorial changed story state")
    settle()

    # 4. with an item held, the ring has three actions; screenshot; a tap outside closes it and does nothing else
    pg.locator('#inv [data-k="lantern"]').tap()
    pg.wait_for_selector('#inv [data-k="lantern"].on')
    pg.wait_for_timeout(450)
    press(*hs_xy("boat"))
    pg.wait_for_selector("#ring.on .ra", timeout=3000)
    labels = pg.locator("#ring .ra small").all_inner_texts()
    if len(labels) != 3 or not labels[2].startswith("Χρήση:") or "Φανάρι" not in labels[2]:
        raise TestFailure(f"touch: ring with the lantern held wrong: {labels}")
    pg.wait_for_timeout(350)  # entry animation
    SHOTS.mkdir(exist_ok=True)
    pg.screenshot(path=str(SHOTS / "touch-ring.png"))
    st = pg.locator("#stage").bounding_box()
    for sel in ("#ring .lens", "#ring .rt", "#ring .ra"):
        for b in [pg.locator(sel).nth(i).bounding_box() for i in range(pg.locator(sel).count())]:
            if b["x"] < st["x"] + 2 or b["y"] < st["y"] + 2 or b["x"] + b["width"] > st["x"] + st["width"] - 2 \
                    or b["y"] + b["height"] > st["y"] + st["height"] - 2:
                raise TestFailure(f"touch: ring part {sel} {b} not inside the stage {st}")
    vw = pg.evaluate("() => [document.documentElement.scrollWidth, innerWidth]")
    if vw[0] > vw[1]:
        raise TestFailure(f"touch: horizontal scroll with the ring open {vw}")
    ox, oy = svg_xy(700, 470)
    tap(ox, oy)
    if pg.locator("#ring.on").count():
        raise TestFailure("touch: an outside tap did not close the ring")
    r = pg.evaluate("() => [moving, busy, S.sel]")
    if r != [False, False, "lantern"]:
        raise TestFailure(f"touch: the outside tap that closed the ring also acted: {r}")
    # «Χρήση: Φανάρι» from the ring applies the item (the boat in lantern light)
    press(*hs_xy("boat"))
    pg.wait_for_selector("#ring.on .ra", timeout=3000)
    pg.wait_for_timeout(350)  # entry animation (buttons scale in): measure them once they are still
    bu = pg.locator('#ring .ra[data-a="use"]').bounding_box()
    tap(bu["x"] + bu["width"] / 2, bu["y"] + bu["height"] / 2)
    g.expect("idle")
    if not pg.evaluate("() => S.f.rope === 1 && S.notes.some(n => n.includes('κομμένο με μαχαίρι'))"):   # Ζ4: Κ1.Σ2 — the lifebuoy's rope, cut
        raise TestFailure("touch: «Χρήση: Φανάρι» from the ring did not use the lantern on the boat")
    settle()

    # 5. long press on the ground: every hotspot name appears for a moment
    gx, gy = svg_xy(330, 470)
    press(gx, gy)
    pg.wait_for_selector("#tags.on .tg", timeout=2000)
    n_tags, n_hs = pg.evaluate("() => [document.querySelectorAll('#tags .tg').length, hsList().length]")
    if n_tags != n_hs or pg.evaluate("() => moving || busy"):
        raise TestFailure(f"touch: ground long press showed {n_tags} names for {n_hs} hotspots (or acted)")
    names = pg.locator("#tags .tg").all_inner_texts()
    pg.screenshot(path=str(SHOTS / "touch-names.png"))
    pg.wait_for_selector("#tags:not(.on)", timeout=4000)
    settle()

    # 6. double tap on the ground = run
    dx, dy = svg_xy(150, 468)
    dtap(dx, dy)
    r = pg.evaluate("() => [moving, running]")
    if r != [True, True]:
        raise TestFailure(f"touch: double tap on the ground should run, got {r}")
    settle()

    # 7. double tap on a scene-changing exit = jump; on the unvisited cave mouth = a run only (reviewer note 5)
    dtap(*hs_xy("toBeach"))
    try:
        pg.wait_for_function("() => document.getElementById('scn').textContent === 'Η παραλία'", timeout=900)
    except Exception:  # noqa: BLE001
        raise TestFailure(f"touch: double tap on toBeach did not change scene at once ({g.scene()!r})")
    g.expect("idle")
    settle()
    dtap(*hs_xy("cave"))
    r = pg.evaluate("() => [moving, running, document.getElementById('scn').textContent]")
    if r != [True, True, "Η παραλία"]:
        raise TestFailure(f"touch: double tap on the unvisited cave should be a run on the beach, got {r}")
    g.expect("idle")
    if g.scene() != "Η παραλία":
        raise TestFailure("touch: double tap on the unvisited cave changed scene")
    settle()

    # 8. (Κριτής B3) long press, then the finger slides ~40px before lifting: the browser starts a pan and sends
    #    pointercancel instead of pointerup. The ring that opened must still work, and the next tap must not be eaten.
    if pg.locator("#inv .it.on").count():
        pg.evaluate("() => { S.sel = null; drawInv(); }")
    bx, by = hs_xy("bag")
    touch("touchStart", bx, by)
    pg.wait_for_timeout(650)
    for i in range(1, 5):
        touch("touchMove", bx, by - 10 * i)
        pg.wait_for_timeout(30)
    touch("touchEnd", bx, by - 40)
    pg.wait_for_timeout(350)
    if not pg.locator("#ring.on").count():
        raise TestFailure("touch: long press + slide did not leave the ring open")
    be = pg.locator('#ring .ra[data-a="ex"]').bounding_box()
    tap(be["x"] + be["width"] / 2, be["y"] + be["height"] / 2)
    want = pg.evaluate("() => SC.beach.hs().find(h => h.id === 'bag').ex")
    try:
        pg.wait_for_function("w => document.getElementById('txt').textContent === w", arg=want, timeout=STEP_TIMEOUT)
    except Exception:  # noqa: BLE001
        raise TestFailure("touch: after long press + slide (pointercancel) the ring buttons do nothing")
    g.expect("idle")
    settle()
    if pg.locator("#ring.on").count():
        tap(*svg_xy(700, 470))
        settle()
    wx, wy = svg_xy(420, 470)
    tap(wx, wy)
    if not pg.evaluate("() => moving"):
        raise TestFailure("touch: the first tap after a cancelled long press was swallowed (stale gesture)")
    settle()

    # 9. a burst of four fast taps on a hotspot acts once (like a mouse double-click: e.detail>1 is ignored)
    t0 = pg.evaluate("() => S.t")
    px, py = hs_xy("plank")
    for _ in range(4):
        tap(px, py)
    g.expect("idle")
    if pg.evaluate("() => S.t") - t0 != 1:
        raise TestFailure(f"touch: four fast taps cost {pg.evaluate('() => S.t') - t0} minutes, expected 1 (one hit())")
    settle()
    # 10. (B4, bug 1) the pockets sit in one row on a phone; the satchel button (>=44px) opens on a tap, a tap on an item
    #     selects it, a tap on the backdrop closes it; a long press in the scene keeps its meaning (no satchel)
    pg.evaluate("() => give('bag')")  # a second pocket item (the bag hotspot was only examined above)
    tops = pg.eval_on_selector_all("#inv .it", "els => els.map(e => Math.round(e.getBoundingClientRect().top))")
    if len(tops) < 2 or len(set(tops)) != 1:
        raise TestFailure(f"touch: pockets not in one row at 390px (tops {tops})")
    bb = pg.locator("#bBag").bounding_box()
    if bb["width"] < 44 or bb["height"] < 44 or abs(bb["y"] - pg.locator("#inv .it").first.bounding_box()["y"]) > 8:
        raise TestFailure(f"touch: satchel button too small or not beside the pockets: {bb}")
    pg.locator("#bBag").tap()
    pg.wait_for_selector("#bag.show", timeout=3000)
    pg.locator('#bagGrid [data-bi="bag"]').tap()
    if pg.inner_text("#bagDet .bd-n") != "Σάκος":
        raise TestFailure("touch: tapping an item in the satchel did not select it")
    pg.mouse.click(4, 4)  # the backdrop (outside the satchel card)
    pg.wait_for_selector("#bag", state="hidden", timeout=3000)
    settle()
    press(*svg_xy(330, 470))
    if pg.locator("#bag.show").count():
        raise TestFailure("touch: a long press on the ground opened the satchel")
    pg.wait_for_selector("#tags:not(.on)", timeout=4000)
    print(f"  [touch] tap/ring/examine/use/outside-close ok; ground names {names}; double tap run + exit jump + note 5 ok; satchel tap ok")


def run_touch(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True, ctx_opts=TOUCH_CTX)
    g.path = "touch"
    t0 = time.time()
    result = {"label": label, "path": "touch", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_touch(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-touch.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


def check_satchel(g):
    """B4 satchel «Αποσκευές» (1280x800, mouse + keyboard): opens with the #bBag button, a right click on the stage and
    the key I; closes with Esc, right click, the close button and the backdrop. Lists items once they are given, examines
    one in close-up without costing time, «Κράτα» holds it exactly like the pocket icon; the folder fills from the story
    (Markos's wall, the logbook, the ARGOS photos), each document opens in a close-up; photos + Markos's notes combine
    (flag S.f.linked + a note); a wrong pair gets a reply. S.docs survives save/load and old saves without the field.
    Also bug 2: the options of a choice are inside the 800px window."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    g.require_item("pen")   # Ζ9ε1: the doctor's pen from the prologue — set aside here, so the checks below start from an empty satchel
    pg.evaluate("() => take('pen')")
    bb = pg.locator("#bBag").bounding_box()
    if not bb or bb["width"] < 44 or bb["height"] < 44:
        raise TestFailure(f"satchel: the #bBag button is missing or smaller than 44px: {bb}")

    def opened(how):
        try:
            pg.wait_for_selector("#bag.show", timeout=3000)
        except Exception:  # noqa: BLE001
            raise TestFailure(f"satchel: did not open with {how}")

    def closed(how):
        try:
            pg.wait_for_selector("#bag", state="hidden", timeout=3000)
        except Exception:  # noqa: BLE001
            raise TestFailure(f"satchel: did not close with {how}")

    def stage_xy(x=400, y=470):
        return pg.evaluate(SVG_TO_CLIENT_JS, [x, y])

    # open/close every way, with nothing in it yet
    pg.click("#bBag"); opened("the button")
    if not pg.locator("#bagGrid .bempty").count():
        raise TestFailure("satchel: an empty satchel should say so")
    pg.keyboard.press("Escape"); closed("Esc")
    cx, cy = stage_xy()
    pg.mouse.click(cx, cy, button="right"); opened("a right click on the stage")
    if pg.evaluate("() => moving || busy"):
        raise TestFailure("satchel: the right click also walked/acted in the scene")
    pg.mouse.click(cx, cy, button="right"); closed("a second right click")
    pg.keyboard.press("i"); opened("the key I")
    pg.click("#bagClose"); closed("the close button")
    pg.keyboard.press("i"); opened("the key I (again)")
    pg.mouse.click(6, 6); closed("a click on the backdrop")

    # items appear once the story gives them; bug 2 on the way (the beach bag is a 4-option choice)
    g.hit("crate")
    g.require_item("lantern")
    g.go("toBeach", "Η παραλία")
    g.hit("bag", expect="opts")
    pg.wait_for_timeout(900)  # smooth scroll
    vh = pg.evaluate("() => innerHeight")
    bottoms = pg.evaluate("() => [...document.querySelectorAll('#opts .opt')].map(b => b.getBoundingClientRect().bottom)")
    if not bottoms or max(bottoms) > vh + 1:
        raise TestFailure(f"bug 2: dialogue options below the {vh}px window: {bottoms}")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.screenshot(path=str(SHOTS / "dialog-1280.png"))
    g.choose("Τον κρατάω ακέραιο")
    g.require_item("bag")
    t0 = pg.evaluate("() => S.t")
    pg.click("#bBag"); opened("the button (with items)")
    have = pg.eval_on_selector_all("#bagGrid [data-bi]", "els => els.map(e => e.dataset.bi)")
    if have != ["lantern", "bag"]:
        raise TestFailure(f"satchel: items listed {have}, expected ['lantern', 'bag']")
    # examine = close-up, free
    pg.click('#bagGrid [data-bi="bag"]')
    if pg.inner_text("#bagDet .bd-n") != "Σάκος":
        raise TestFailure("satchel: selecting the bag did not show its name")
    pg.click('#bagDet [data-ba="ex"]')
    pg.wait_for_selector("#bagX:not([hidden]) .bx-art svg")
    if pg.inner_text("#bagX h3") != "Σάκος" or len(pg.inner_text("#bagX .bx-t")) < 80:
        raise TestFailure("satchel: the close-up of the bag has no name/long text")
    pg.wait_for_timeout(300)
    pg.keyboard.press("Escape")  # Esc in a close-up = back to the satchel
    pg.wait_for_selector("#bagX", state="hidden")
    if not pg.locator("#bag.show").count():
        raise TestFailure("satchel: Esc in the close-up closed the whole satchel")
    # a wrong combination gets a reply (and changes nothing)
    pg.click('#bagGrid [data-bi="lantern"]')
    pg.click('#bagDet [data-ba="comb"]')
    pg.click('#bagDet [data-ct="i:bag"]')
    w1 = pg.inner_text("#bagSay")
    if not w1 or pg.locator("#bagSay.ok").count():
        raise TestFailure("satchel: a wrong combination got no reply")
    pg.click('#bagDet [data-ba="comb"]')
    pg.click('#bagDet [data-ct="i:bag"]')
    if pg.inner_text("#bagSay") == w1:
        raise TestFailure("satchel: the same wrong-combination reply twice in a row")
    # «Κράτα» = the pocket icon: S.sel set, the satchel closes, the scene uses it
    pg.click('#bagDet [data-ba="hold"]'); closed("«Κράτα»")
    pg.wait_for_selector('#inv [data-k="lantern"].on')
    if pg.evaluate("() => S.sel") != "lantern":
        raise TestFailure("satchel: «Κράτα» did not hold the lantern")
    if pg.evaluate("() => S.t") != t0:
        raise TestFailure(f"satchel: time passed while it was open ({t0} -> {pg.evaluate('() => S.t')})")
    pg.click('#inv [data-k="lantern"]')
    pg.wait_for_selector('#inv [data-k="lantern"]:not(.on)')

    # the folder fills from the story: Markos's wall (Ε1: through the padlock, in the store), the logbook, the ARGOS photos
    g.go("toHarbor2", "Το λιμάνι")
    g.go("toTower", "Ο κάβος")
    g.hit("shed")
    g.hit("shed", expect="cu:lock")
    g.padlock("0000")
    g.expect("idle")
    g.hit("wall")
    g.go("toCape", "Ο κάβος")
    g.hit("door", expect="cu:pad")
    g.keypad("1887")
    g.expect("idle")
    g.hit("log")
    pg.evaluate("() => { S.f.k1out = 1; }")   # Ζ4: the log at the console is cycle 2's (in cycle 1 ΑΡΓΟΣ hides)
    g.hit("argos", expect="opts")
    g.choose("φωτογραφίζω")
    docs = pg.evaluate("() => S.docs")
    if docs != ["notes", "log", "photos"]:
        raise TestFailure(f"satchel: S.docs {docs}, expected ['notes', 'log', 'photos']")
    pg.keyboard.press("i"); opened("the key I (folder)")
    pg.click('#bag [data-tab="docs"]')
    want = {"log": ["Τροφοδοσία (Β)", "Περιστροφή (Γ)", "Λυχνία (Α)", "22:40"],
            "notes": ["Ό,τι δεν μετράς, δεν σε κρίνει", "ΝΑ ΜΗΝ ΜΠΟΥΝ"],
            "photos": ["23:10", "Συμβάντα: 0", "Ξεκουραστείτε, κύριε Στάθη"]}
    for d, bits in want.items():
        pg.click(f'#bagGrid [data-doc="{d}"]')
        pg.click('#bagDet [data-ba="read"]')
        pg.wait_for_selector(f'#bagX:not([hidden]) [data-docv="{d}"]')
        txt = pg.inner_text("#bagX")
        miss = [b for b in bits if b not in txt]
        if miss:
            raise TestFailure(f"satchel: document {d} close-up misses {miss}")
        if d == "photos" and pg.locator("#bagX .pol").count() != 3:
            raise TestFailure("satchel: the ARGOS photos should be three prints")
        if d == "log" and g.shots_on:
            pg.wait_for_timeout(500)
            pg.screenshot(path=str(SHOTS / "satchel-doc-1280.png"))
        pg.click('#bagX [data-ba="back"]')
        pg.wait_for_selector("#bagX", state="hidden")
    # the combination that teaches: photos + Markos's notes
    n0 = pg.evaluate("() => S.notes.length")
    pg.click('#bagGrid [data-doc="notes"]')
    pg.click('#bagDet [data-ba="comb"]')
    pg.click('#bagDet [data-ct="i:photo"]')
    pg.wait_for_selector("#bagSay.ok")
    if pg.evaluate("() => S.f.linked") != 1 or pg.evaluate("() => S.notes.length") != n0 + 1:
        raise TestFailure("satchel: photos + Markos's notes did not set S.f.linked and add a note")
    if "Ό,τι δεν μετράς" not in pg.inner_text("#bagSay"):
        raise TestFailure("satchel: the combination text does not quote Markos's phrase")
    pg.click('#bagDet [data-ba="read"]')
    pg.wait_for_selector('#bagX:not([hidden]) .ic.mine')  # Aris's own card now pinned on the wall
    pg.click('#bagX [data-ba="back"]')
    pg.click('#bag [data-tab="items"]')
    pg.click('#bagGrid [data-bi="photo"]')
    if g.shots_on:
        pg.wait_for_timeout(400)
        pg.screenshot(path=str(SHOTS / "satchel-1280.png"))
        pg.set_viewport_size({"width": 390, "height": 844})
        pg.wait_for_timeout(400)
        over = pg.evaluate("() => [document.documentElement.scrollWidth, innerWidth]")
        if over[0] > over[1]:
            raise TestFailure(f"satchel: horizontal scroll at 390px {over}")
        pg.screenshot(path=str(SHOTS / "satchel-390.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
    pg.keyboard.press("Escape"); closed("Esc (end)")
    g.expect("idle")

    # S.docs survives save/load; an old save without it gets the folder back from the flags
    g.page.evaluate("() => save()")
    for old in (False, True):
        if old:
            pg.evaluate("() => { const s = JSON.parse(localStorage.getItem(KEY)); delete s.docs; localStorage.setItem(KEY, JSON.stringify(s)); }")
        pg.reload()
        pg.wait_for_selector("#start.show")
        pg.click("#bCont")
        pg.wait_for_selector("#start", state="hidden")
        got = pg.evaluate("() => [S.docs.slice().sort(), !!S.f.linked, S.inv]")
        if got[0] != ["log", "notes", "photos"] or not got[1]:
            raise TestFailure(f"satchel: after {'an old save' if old else 'save/load'} docs/flags are {got}")
    print("  [satchel] button/right click/I open; Esc/right click/✕/backdrop close; examine free; hold; "
          "folder log+notes+photos; photos+notes -> S.f.linked; save/load + old save ok; bug 2 options in view")


def run_satchel(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "satchel"
    t0 = time.time()
    result = {"label": label, "path": "bag", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_satchel(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-satchel.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


# --- B5: cinematic close-ups -------------------------------------------------
CU_JS = """() => { const c = document.querySelector('#cu'), s = document.querySelector('#stage').getBoundingClientRect(),
  r = c.getBoundingClientRect(), h = document.querySelector('header.top').getBoundingClientRect();
  return {cls: c.className, kind: c.dataset.cu, push: document.querySelector('#stage').classList.contains('cu-push'),
          inStage: Math.abs(r.left - s.left) < 4 && Math.abs(r.right - s.right) < 4 && Math.abs(r.top - s.top) < 4 && Math.abs(r.bottom - s.bottom) < 4,  // inside the 2px stage border
          belowHeader: r.top >= h.bottom - 1, sw: document.documentElement.scrollWidth, vw: innerWidth,
          rects: [r.top, r.bottom, s.top, s.bottom, h.bottom].map(Math.round)}; }"""


def check_closeup(g):
    """B5 close-ups (1280x800 mouse, plus a 390x844 screenshot of each): the monument (with the fresh «Λ. Μ.»), the keypad
    (wrong code = red flash, right code opens the door), the switchboard (wrong order = spark, levers drop) and the ARGOS
    console (log lines typed in step with the dialogue, purged after the photo; black screen with a reflection once ARGOS
    is killed). Each one opens with the camera push-in, sits exactly on the stage (below the header, no horizontal
    scroll), and closes with Esc, «Πίσω», a right click or a click on the letterbox. Bug 11: a reload right after
    Nikos gives the fuse keeps the fuse."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")

    def ready(kind):
        try:
            pg.wait_for_selector(f'#cu.ready[data-cu="{kind}"]', timeout=5000)
        except Exception:  # noqa: BLE001
            raise TestFailure(f"close-up {kind!r} did not open: {pg.evaluate(CU_JS)}")
        info = pg.evaluate(CU_JS)
        if not info["push"]:
            raise TestFailure(f"close-up {kind!r}: the scene was not pushed in (#stage.cu-push)")
        if not info["inStage"] or not info["belowHeader"]:
            raise TestFailure(f"close-up {kind!r} is not laid exactly over the stage: {info}")
        if pg.evaluate("() => !!(document.querySelector('#hero.walking'))"):
            raise TestFailure(f"close-up {kind!r}: Aris still walking under it")

    def gone(how):
        try:
            pg.wait_for_function("() => !document.querySelector('#cu.on') && !cuIsOpen()", timeout=3000)
        except Exception:  # noqa: BLE001
            raise TestFailure(f"close-up did not close with {how}: {pg.evaluate(CU_JS)}")

    def shots(name):
        if not g.shots_on:
            return
        SHOTS.mkdir(exist_ok=True)
        pg.wait_for_timeout(350)
        pg.screenshot(path=str(SHOTS / f"closeup-{name}-1280.png"))
        pg.set_viewport_size({"width": 390, "height": 844})
        pg.wait_for_timeout(450)
        info = pg.evaluate(CU_JS)
        if info["sw"] > info["vw"] or not info["inStage"] or not info["belowHeader"]:
            raise TestFailure(f"close-up {name} at 390px: {info}")
        pg.locator("#stage").scroll_into_view_if_needed()
        pg.screenshot(path=str(SHOTS / f"closeup-{name}-390.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
        pg.wait_for_timeout(250)

    def letterbox():
        box = pg.locator("#cu .cu-bar.b").bounding_box()
        pg.mouse.click(box["x"] + box["width"] * .9, box["y"] + box["height"] / 2)

    # 1. the monument: opens with the plaque dialogue, the fresh initials are carved (Nikos not met yet)
    t0 = pg.evaluate("() => S.t")
    g.hit("plaque", expect=None)
    ready("stone")
    if g.state() != "more":
        raise TestFailure("monument close-up: the plaque dialogue should run beside it")
    if pg.locator("#cu .fresh").count() != 1 or pg.locator("#cu .dust").count() != 1:
        raise TestFailure("monument close-up: no freshly carved «Λ. Μ.» with stone dust")
    shots("monument")
    pg.keyboard.press("Escape"); gone("Esc (monument)")
    g.expect("idle")
    if "Μνημείο: η Μεγάλη Θύελλα έγινε το 1887." not in pg.evaluate("() => S.notes") or not pg.evaluate("() => S.f.carved"):
        raise TestFailure("monument: note/flag lost")
    g.hit("plaque", expect=None); ready("stone")
    pg.click("#cuBack"); gone("Πίσω (monument)")
    g.expect("idle")
    g.hit("plaque", expect=None); ready("stone")
    g.expect("idle")  # a passive close-up closes by itself when its dialogue ends
    gone("end of dialogue (monument)")

    # 2. the keypad on the lighthouse door
    g.go("toTower", "Ο κάβος")
    g.hit("door", expect="cu:pad"); ready("pad")
    for d in "1887":
        if pg.locator(f'#cu [data-d="{d}"]').count() != 1:
            raise TestFailure(f"keypad: no [data-d={d}] key")
    shots("keypad")
    pg.keyboard.press("Escape"); gone("Esc (keypad)")
    g.expect("idle")
    g.hit("door", expect="cu:pad"); ready("pad")
    for d in "1234":
        pg.click(f'#cu [data-d="{d}"]')
    pg.click('#cu [data-d="OK"]')
    if pg.inner_text("#disp") != "ΛΑΘΟΣ" or "bad" not in pg.get_attribute("#cuArt", "class"):
        raise TestFailure("keypad: a wrong code should flash red and read ΛΑΘΟΣ")
    pg.wait_for_timeout(950)
    if pg.evaluate("() => S.f.unlocked"):
        raise TestFailure("keypad: wrong code unlocked the door")
    pg.click("#cuBack"); gone("Πίσω (keypad)")
    g.expect("idle")
    g.hit("door", expect="cu:pad"); ready("pad")
    box = pg.locator("#cu .cu-art").bounding_box()
    pg.mouse.click(box["x"] + box["width"] * .5, box["y"] + box["height"] * .5, button="right"); gone("right click (keypad)")
    g.expect("idle")
    g.hit("door", expect="cu:pad"); ready("pad")
    letterbox(); gone("a click on the letterbox (keypad)")
    g.expect("idle")
    g.hit("door", expect="cu:pad")
    g.keypad("1887")
    g.expect("idle")
    if g.scene() != "Μέσα στον φάρο":
        raise TestFailure("keypad close-up: 1887 did not open the lighthouse")

    # 3. the ARGOS console: the log is typed on the screen, then purged after the photos (Ζ4: cycle 2's — in cycle 1 he hides)
    pg.evaluate("() => { S.f.k1out = 1; }")
    g.hit("argos", expect="opts"); ready("argos")
    pg.wait_for_function("() => [...document.querySelectorAll('#cuLines .ln')].some(l => l.textContent.includes('23:42'))", timeout=6000)
    shots("argos")
    g.choose(OPT["photo"], expect=None)
    for _ in range(2):  # «Κλικ. Κλικ. Κλικ.» → ARGOS: «Εκκαθάριση αρχείων.» → «Οι γραμμές σβήνουν…» (cue 'purge')
        if g.state() != "more":
            raise TestFailure("ARGOS close-up: the photo dialogue ended too early")
        pg.click("#dlg")
    try:
        pg.wait_for_function("""() => { const L = [...document.querySelectorAll('#cuLines .ln')];
          return cuKind() === 'argos' && L.length && L.every(l => !l.textContent.includes('23:')) && L.some(l => l.textContent.includes('ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ')); }""", timeout=8000)
    except Exception:  # noqa: BLE001
        raise TestFailure("ARGOS close-up: the log lines were not deleted on screen")
    pg.keyboard.press("Escape"); gone("Esc (ARGOS)")
    g.expect("idle")
    g.require_item("photo")
    # Ζ1: Esc closed the console in the middle of the talk — it is kept and the next touch finishes it before anything new
    if pg.evaluate("() => PEND.has('inside:argos')"):
        g.hit("argos", expect="idle")
        pg.wait_for_selector("#cu:not(.on)", timeout=6000)
    g.hit("argos", expect=None); ready("argos")
    pg.click("#cuBack"); gone("Πίσω (ARGOS)")
    g.expect("idle")
    if not pg.evaluate("() => S.f.creator"):
        raise TestFailure("ARGOS: second visit did not set S.f.creator")

    # 4. the switchboard (the fuse put in by hand: the route to it is covered by the playthroughs)
    pg.evaluate("() => { take('fuse'); S.f.fuseIn = 1; S.f.box = 1; render(); }")
    g.hit("box", expect="cu:sw"); ready("sw")
    shots("switches")
    pg.keyboard.press("Escape"); gone("Esc (switches)")
    g.expect("idle")
    g.hit("box", expect="cu:sw"); ready("sw")
    pg.click('#sws [data-s="Α"]')
    if "spark" not in pg.get_attribute("#cuArt", "class"):
        raise TestFailure("switches: a wrong first lever should spark")
    pg.wait_for_function("() => !document.querySelector('#sws .on')", timeout=3000)
    pg.click('#sws [data-s="Β"]')
    if pg.locator('#sws [data-s="Β"].on').count() != 1:
        raise TestFailure("switches: lever Β did not stay up")
    pg.click("#cuBack"); gone("Πίσω (switches)")
    g.expect("idle")
    if pg.evaluate("() => S.f.lit"):
        raise TestFailure("switches: the lamp lit without the right order")

    # 5. ARGOS killed: a black screen with Aris's reflection
    pg.evaluate("() => { S.f.lit = 1; S.f.argos = 'kill'; render(); }")
    g.hit("argos", expect=None); ready("argos")
    if pg.locator("#cuScr.m-dead .refl").count() != 1:
        raise TestFailure("ARGOS close-up: no dead screen with a reflection after kill")
    shots("argos-dead")
    letterbox(); gone("a click on the letterbox (ARGOS)")
    g.expect("idle")
    if pg.evaluate("() => S.t") - t0 > 40:
        raise TestFailure("close-ups cost too much time")

    # 6. bug 11: what the end of a dialogue gives is saved at once (reload right after Nikos hands over the fuse)
    pg.evaluate("() => { S.f.lit = 0; S.f.argos = undefined; S.f.fuseIn = 0; S.f.cave = 1; goto('cave', 606, 468); caveIntro(); }")
    g.expect("opts")
    g.require_item("fuse")
    g.choose(OPT["n1Know"])
    pg.reload()
    pg.wait_for_selector("#start.show")
    pg.click("#bCont")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    if not g.has_item("fuse") or not pg.evaluate("() => S.f.metN"):
        raise TestFailure("bug 11: the fuse Nikos gave at the end of the dialogue was lost on reload")
    print("  [closeup] monument/keypad/switches/ARGOS open with push-in; Esc/Πίσω/right click/letterbox close; "
          "wrong code + spark; ARGOS log typed and purged; dead screen; bug 11 fuse survives reload")


def run_closeup(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "closeup"
    t0 = time.time()
    result = {"label": label, "path": "cu", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_closeup(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-closeup.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result

# --- Γ2α: the harbour's live light -------------------------------------------
# Region of the boat «Γαλήνη»'s hull: mean brightness while the beam touches it vs. after it passed.
HARBOR_TOUCH_JS = """() => new Promise(done => {
  const c = document.querySelector('#cv'), k = c.width / 800, R = [262, 300, 80, 36];
  const mean = () => { const d = c.getContext('2d').getImageData(Math.round(R[0] * k), Math.round(R[1] * k), Math.round(R[2] * k), Math.round(R[3] * k)).data;
    let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4); };
  let lit = null, dark = null, maxA = 0, tOff = 0; const t0 = performance.now();
  (function f() {
    const a = RND.touch('boat'), now = performance.now(); maxA = Math.max(maxA, a);
    if (a > .7 && lit === null) lit = mean();
    if (a === 0 && lit !== null && !tOff) tOff = now;
    if (tOff && now - tOff > 400 && dark === null) dark = mean();
    if ((lit !== null && dark !== null) || now - t0 > 14000) return done({lit, dark, maxA});
    requestAnimationFrame(f);
  })();
})"""


def check_harbor(g):
    """Γ2α: parallax layers drift with Aris (front layer fixed), the moon dims under a cloud, and the lit
    lighthouse beam «touches» the boat (pixels change) — while nothing of it exists when the lamp is dark."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    g.check_canvas()
    # 1. parallax: far layer moves more than the mid one, opposite to Aris
    par = []
    for x in (60, 740):
        pg.evaluate("x => { moving = false; hx = x; hy = 450; place(); }", x)
        pg.wait_for_timeout(2600)
        par.append(pg.evaluate("() => RND.par()"))
    dfar, dmid = par[0]["far"] - par[1]["far"], par[0]["mid"] - par[1]["mid"]
    if not (dfar > 6 and dmid > 3 and dfar > dmid):
        raise TestFailure(f"harbour parallax: far/mid shift {dfar:.1f}/{dmid:.1f} px between x=60 and x=740")
    pg.evaluate("() => { hx = 400; hy = 450; place(); }")
    # 2. the moon dims when a cloud crosses it (render clock sampled over a full cloud cycle)
    ml = pg.evaluate("() => { const a = []; for (let t = 0; t < 270; t += 1) { RND.draw(t * 1000); a.push(RND.moonLight()); } return [Math.min(...a), Math.max(...a)]; }")
    if not (ml[0] < .7 and ml[1] > .98):
        raise TestFailure(f"harbour moon: light range {ml} (expected to dim under a cloud and recover)")
    # 3. dark lighthouse: the beam touches nothing
    mx = pg.evaluate("""() => new Promise(done => { let m = 0; const t0 = performance.now();
      (function f() { for (const id of ['cafe', 'boat', 'plaque', 'net', 'crate']) m = Math.max(m, RND.touch(id));
        if (performance.now() - t0 > 1500) return done(m); requestAnimationFrame(f); })(); })""")
    if mx != 0:
        raise TestFailure(f"harbour: beam touch {mx} while the lighthouse is dark")
    # 4. lit: the sweep lights the boat, then lets it go
    pg.evaluate("() => { S.f.lit = 1; render(); }")
    pg.wait_for_function("() => RND.ready()")
    r = pg.evaluate(HARBOR_TOUCH_JS)
    if r["lit"] is None or r["dark"] is None or r["lit"] - r["dark"] < 8:
        raise TestFailure(f"harbour: beam touch did not light the boat {r}")
    print(f"  [harbor] parallax far {dfar:.1f}px mid {dmid:.1f}px · moon light {ml[0]:.2f}..{ml[1]:.2f} · boat lit {r['lit']:.0f} vs {r['dark']:.0f}")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        for tag, (w, h) in SIZES.items():
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_function("() => RND.touch('boat') > .6", timeout=STEP_TIMEOUT)
            pg.screenshot(path=str(SHOTS / f"harbor-lit-{w}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
    pg.evaluate("() => { S.f.lit = 0; render(); }")


# --- Γ2β: the cape's live light ----------------------------------------------
# Darkness rule (§5.1.5): share of #cv pixels in the darkest third (L* < 33) on a 160x100 grid, plus mid/bright shares.
DARK_JS = """() => {
  const c = document.querySelector('#cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
  let dark = 0, mid = 0, hi = 0, n = 0;
  for (let gy = 0; gy < 100; gy++) for (let gx = 0; gx < 160; gx++) {
    const i = (Math.floor((gy + .5) * c.height / 100) * c.width + Math.floor((gx + .5) * c.width / 160)) * 4;
    const Y = .2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]);
    const L = Y > .008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
    n++; if (L < 33) dark++; else if (L <= 70) mid++; else hi++;
  }
  return {dark: dark / n, mid: mid / n, hi: hi / n};
}"""
# Mean RGB of logical rectangles of #cv (the tower's two oxblood bands, left of the hatched shadow).
STRIPES_JS = """() => {
  const c = document.querySelector('#cv'), k = c.width / 800, out = [];
  for (const R of [[430, 188, 34, 20], [424, 298, 40, 28]]) {
    const d = c.getContext('2d').getImageData(Math.round(R[0] * k), Math.round(R[1] * k), Math.round(R[2] * k), Math.round(R[3] * k)).data;
    let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4; out.push([r / n, g / n, b / n]);
  }
  return out;
}"""
# One lamp turn (~8.6 s): per touch object its max level, the brightest mean of its region while lit (> .7) and the
# darkest while untouched (the full-screen flare when the lamp faces us makes "just after" unreliable), and whether every touched frame had the spill point ON the painted cone (same side as the
# cone, within its length) and the object under that point.
CAPE_TOUCH_JS = """() => new Promise(done => {
  const c = document.querySelector('#cv'), k = c.width / 800, L = SC.tower.lamp;
  const R = {rock: [250, 430, 80, 34], rail: [548, 462, 240, 40], shed: [606, 346, 76, 70], door: [442, 366, 36, 52]};
  const box = Object.fromEntries(SC.tower.touch().map(o => [o.id, o.box]));
  const mean = r => { const d = c.getContext('2d').getImageData(Math.round(r[0] * k), Math.round(r[1] * k), Math.round(r[2] * k), Math.round(r[3] * k)).data;
    let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4); };
  const res = {}; for (const id in R) res[id] = {max: 0, lit: null, dark: null, frames: 0, offCone: 0};
  const t0 = performance.now();
  (function f() {
    const now = performance.now(), sp = RND.spill();
    for (const id in R) { const o = res[id], a = RND.touch(id), b = box[id], cx = b[0] + b[2] / 2, hw = b[2] / 2;
      o.max = Math.max(o.max, a);
      if (a > .05) { o.frames++;
        const onCone = sp.a > 0 && Math.abs(sp.x - L.x) <= Math.abs(sp.len) + 1 && (sp.x - L.x) * sp.len >= 0;
        const under = Math.abs(sp.x - cx) <= hw + sp.w + 1;
        if (!onCone || !under) o.offCone++; }
      if (a > .7) o.lit = Math.max(o.lit || 0, mean(R[id]));
      else if (a === 0) o.dark = Math.min(o.dark === null ? 1e9 : o.dark, mean(R[id]));
    }
    if (now - t0 > 8600) return done(res);   // one full turn of the lamp (8 s) and a little more
    requestAnimationFrame(f);
  })();
})"""


def check_cape(g):
    """Γ2β: the cape repainted with the harbour's system — parallax far/mid layers, the moon dimming under a cloud
    (and by ~30% while the lighthouse burns), matte (not bright red) oxblood bands, the darkness rule, and the beam
    «touching» rock / railing / store / door only while lit, each touch tied to a point on the painted cone."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    g.go("toTower", "Ο κάβος")
    pg.wait_for_function("() => RND.ready()")
    # 1. parallax
    par = []
    for x in (60, 740):
        pg.evaluate("x => { moving = false; hx = x; hy = 462; place(); }", x)
        pg.wait_for_timeout(2600)
        par.append(pg.evaluate("() => RND.par()"))
    dfar, dmid = par[0]["far"] - par[1]["far"], par[0]["mid"] - par[1]["mid"]
    if not (dfar > 6 and dmid > 3 and dfar > dmid):
        raise TestFailure(f"cape parallax: far/mid shift {dfar:.1f}/{dmid:.1f} px between x=60 and x=740")
    pg.evaluate("() => { hx = 150; hy = 466; place(); }")
    pg.wait_for_timeout(300)
    # 2. the bands are ink-red, not paint-box red; 3. the darkness rule (dark lamp)
    stripes = pg.evaluate(STRIPES_JS)
    for r, gg, b in stripes:
        if r > 110 or r - max(gg, b) > 40:
            raise TestFailure(f"cape: lighthouse bands read as bright red, mean RGB {[round(v) for v in (r, gg, b)]}")
    dk = pg.evaluate(DARK_JS)
    if dk["dark"] < .70:
        raise TestFailure(f"cape darkness rule: only {dk['dark']:.0%} of the frame is dark (L*<33)")
    # 4. the moon dims under a cloud, recovers (render clock over a full cloud cycle)
    ml = pg.evaluate("() => { const a = []; for (let t = 0; t < 270; t += 1) { RND.draw(t * 1000); a.push(RND.moonLight()); } return [Math.min(...a), Math.max(...a)]; }")
    if not (ml[0] < .7 and ml[1] > .98):
        raise TestFailure(f"cape moon: light range {ml} (expected to dim under a cloud and recover)")
    # 5. dark lighthouse: the beam touches nothing
    ids = "['rock', 'rail', 'shed', 'door']"
    mx = pg.evaluate("""() => new Promise(done => { let m = 0; const t0 = performance.now();
      (function f() { for (const id of %s) m = Math.max(m, RND.touch(id));
        if (performance.now() - t0 > 1500) return done(m); requestAnimationFrame(f); })(); })""" % ids)
    if mx != 0:
        raise TestFailure(f"cape: beam touch {mx} while the lighthouse is dark")
    # 6. lit: the moon steps back (~30%), every object is touched once per turn, each touch tied to the painted cone
    pg.evaluate("() => { S.f.lit = 1; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(2500)
    mg = pg.evaluate("() => [RND.moonLight(), RND.moonGlow()]")
    if not (mg[1] < mg[0] * .8 and mg[1] > mg[0] * .55):
        raise TestFailure(f"cape: moon not dimmed ~30% while lit (cloud light {mg[0]:.2f}, given {mg[1]:.2f})")
    r = pg.evaluate(CAPE_TOUCH_JS)
    for id_, o in r.items():
        if o["max"] < .6 or o["lit"] is None or o["dark"] is None:
            raise TestFailure(f"cape: the beam never touched {id_!r} in a full turn {o}")
        if o["offCone"]:
            raise TestFailure(f"cape: {id_!r} was touched in {o['offCone']}/{o['frames']} frames with no painted cone over it")
    for id_, o in r.items():
        if o["lit"] - o["dark"] < 8:
            raise TestFailure(f"cape: beam touch did not light the {id_!r} pixels {o}")
    dl = pg.evaluate(DARK_JS)
    if dl["dark"] < .70:
        raise TestFailure(f"cape darkness rule (lit): only {dl['dark']:.0%} of the frame is dark (L*<33)")
    print(f"  [cape] parallax far {dfar:.1f}px mid {dmid:.1f}px · moon {ml[0]:.2f}..{ml[1]:.2f}, lit x{mg[1] / mg[0]:.2f}"
          f" · bands RGB {[[round(v) for v in s] for s in stripes]} · dark {dk['dark']:.0%}/{dk['mid']:.0%}/{dk['hi']:.0%}"
          f" (lit {dl['dark']:.0%}) · touch " + ", ".join(f"{k} {o['lit']:.0f}/{o['dark']:.0f}" for k, o in r.items()))
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        for tag, (w, h) in SIZES.items():
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_function("() => RND.touch('shed') > .6", timeout=STEP_TIMEOUT)
            pg.screenshot(path=str(SHOTS / f"cape-lit-{w}.png"))
            pg.wait_for_function("() => RND.touch('rock') > .6", timeout=STEP_TIMEOUT)
            pg.screenshot(path=str(SHOTS / f"cape-lit-rock-{w}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
    # 7. dark again: nothing is touched
    pg.evaluate("() => { S.f.lit = 0; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(200)
    mx = pg.evaluate("""() => new Promise(done => { let m = 0; const t0 = performance.now();
      (function f() { for (const id of %s) m = Math.max(m, RND.touch(id));
        if (performance.now() - t0 > 1000) return done(m); requestAnimationFrame(f); })(); })""" % ids)
    if mx != 0:
        raise TestFailure(f"cape: beam touch {mx} after the lighthouse went dark again")
    if g.shots_on:
        for tag, (w, h) in SIZES.items():
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_timeout(300)
            pg.screenshot(path=str(SHOTS / f"cape-dark-{w}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})


def run_cape(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "cape"
    t0 = time.time()
    result = {"label": label, "path": "cape", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_cape(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-cape.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


def run_harbor(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "harbor"
    t0 = time.time()
    result = {"label": label, "path": "hb", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_harbor(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-harbor.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


# --- Γ3α: inside the lighthouse ------------------------------------------------
# Mean RGB of logical rectangles of #cv.
MEANS_JS = """(rects) => {
  const c = document.querySelector('#cv'), k = c.width / 800;
  return rects.map(R => { const d = c.getContext('2d').getImageData(Math.round(R[0] * k), Math.round(R[1] * k), Math.round(R[2] * k), Math.round(R[3] * k)).data;
    let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4; return [r / n, g / n, b / n]; });
}"""
# ~1.5 s of frames: max dust motes drawn, moon shaft strength, max sweep and max touch per object.
INSIDE_LIVE_JS = """(ms) => new Promise(done => {
  const t0 = performance.now(), ids = ['barrel', 'desk', 'stairs'];
  const r = {n: 0, nMin: 1e9, a: 0, s: 0, touch: Object.fromEntries(ids.map(i => [i, 0])), litBarrel: null, darkBarrel: null};
  const c = document.querySelector('#cv'), k = c.width / 800, R = [500, 408, 26, 34];
  const mean = () => { const d = c.getContext('2d').getImageData(Math.round(R[0] * k), Math.round(R[1] * k), Math.round(R[2] * k), Math.round(R[3] * k)).data;
    let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4); };
  (function f() {
    const m = RND.motes(); r.n = Math.max(r.n, m.n); r.nMin = Math.min(r.nMin, m.n); r.a = Math.max(r.a, m.a); r.s = Math.max(r.s, m.s);
    for (const id of ids) r.touch[id] = Math.max(r.touch[id], RND.touch(id));
    const tb = RND.touch('barrel');
    if (tb > .7) r.litBarrel = Math.max(r.litBarrel || 0, mean());
    else if (tb === 0) r.darkBarrel = Math.min(r.darkBarrel === null ? 1e9 : r.darkBarrel, mean());
    if (performance.now() - t0 > ms) return done(r);
    requestAnimationFrame(f);
  })();
})"""


def check_interior(g):
    """Γ3α: the lighthouse interior repainted — enters through the real story path (cape, keypad 1887), checks the
    darkness rule with the lamp dark, the moon shaft (its floor pool brighter than the floor beside it) and the dust motes
    in it, the in-scene ΑΡΓΟΣ screen following the flags (restore no longer says «ΚΛΕΙΔΩΜΕΝΟ»), the chair hiding Aris's legs,
    and, lit, a warmer frame with a weaker moon and the beam sweeping through the window every 8 s, touching the drum."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    g.go("toTower", "Ο κάβος")
    g.hit("door", expect="cu:pad")
    g.keypad("1887")
    g.expect("idle")
    if g.scene() != "Μέσα στον φάρο":
        raise TestFailure("keypad 1887 did not open the lighthouse")
    g.check_canvas()
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate("() => { moving = false; hx = 130; hy = 458; place(); }")
    pg.wait_for_timeout(400)
    # 1. darkness rule, dark lamp
    dk = pg.evaluate(DARK_JS)
    if dk["dark"] < .70:
        raise TestFailure(f"inside darkness rule: only {dk['dark']:.0%} of the frame is dark (L*<33)")
    # 2. the moon shaft: its pool on the floor is clearly brighter than the boards beside it; dust drifts in it
    live = pg.evaluate(INSIDE_LIVE_JS, 1500)
    if live["n"] < 15 or live["a"] < .5:
        raise TestFailure(f"inside: moon shaft/dust missing {live}")
    if live["s"] != 0 or any(v != 0 for v in live["touch"].values()):
        raise TestFailure(f"inside: beam sweep/touch while the lighthouse is dark {live}")
    pool, side = pg.evaluate(MEANS_JS, [[430, 446, 36, 18], [576, 446, 36, 18]])
    if sum(pool) - sum(side) < 60:
        raise TestFailure(f"inside: moon pool not brighter than the floor beside it {pool} vs {side}")
    # 3. the chair at the camera hides Aris's legs (it is always in front of him)
    order = pg.evaluate("y => RND.order(y)", 486)
    if order.index("hero") > order.index("chair"):
        raise TestFailure(f"inside: depth order puts Aris in front of the keeper's chair {order}")
    base = pg.evaluate(PIXELS_JS, [300, 450, [178, 431, 18, 5]])
    behind = pg.evaluate(PIXELS_JS, [187, 486, [178, 431, 18, 5]])
    d_chair = sum(abs(a - b) for a, b in zip(base, behind)) / max(1, len(base))
    if d_chair > 3:
        raise TestFailure(f"inside: hero shows through the keeper's chair (mean diff {d_chair:.1f})")
    pg.evaluate("() => { moving = false; hx = 130; hy = 458; place(); }")
    # 4. the console's screen follows the flags (and restore is no longer «ΚΛΕΙΔΩΜΕΝΟ»)
    scr = pg.evaluate("""() => { const f = S.f, keep = [f.lit, f.argos, f.k1out], out = {};
      for (const [k, lit, a, k1] of [['standby', 0, '', 0], ['dark', 0, '', 1], ['lit', 1, '', 1], ['restore', 1, 'restore', 1], ['advisor', 1, 'advisor', 1], ['kill', 1, 'kill', 1]]) {
        f.lit = lit; f.argos = a; f.k1out = k1; const m = SC.inside.bg();
        out[k] = ['ΑΝΑΜΟΝΗ', 'ΚΛΕΙΔΩΜΕΝΟ', 'ΧΕΙΡΟΚΙΝΗΤΟ', 'ΕΠΑΝΑΦΟΡΑ', 'ΣΥΜΒΟΥΛΟΣ', 'ΑΝΕΝΕΡΓΟ'].filter(w => m.includes('>' + w + '<'));
        out[k + 'Green'] = m.includes(PAL.argosAdv); }
      f.lit = keep[0]; f.argos = keep[1]; f.k1out = keep[2]; return out; }""")
    want = {"standby": ["ΑΝΑΜΟΝΗ"], "dark": ["ΚΛΕΙΔΩΜΕΝΟ"], "lit": ["ΧΕΙΡΟΚΙΝΗΤΟ"], "restore": ["ΕΠΑΝΑΦΟΡΑ"], "advisor": ["ΣΥΜΒΟΥΛΟΣ"], "kill": ["ΑΝΕΝΕΡΓΟ"]}
    for k, w in want.items():
        if scr[k] != w:
            raise TestFailure(f"inside: ΑΡΓΟΣ screen in state {k!r} says {scr[k]}, expected {w}")
    if not scr["advisorGreen"] or scr["restoreGreen"]:
        raise TestFailure(f"inside: ΑΡΓΟΣ screen colour wrong (advisor green {scr['advisorGreen']}, restore green {scr['restoreGreen']})")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.screenshot(path=str(SHOTS / "inside-dark-1280.png"))
        pg.set_viewport_size({"width": 390, "height": 844})
        pg.wait_for_timeout(400)
        pg.screenshot(path=str(SHOTS / "inside-390.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
        pg.wait_for_timeout(300)
    dark_mean = pg.evaluate(MEANS_JS, [[0, 0, 800, 500]])[0]
    # 5. lit: warmer, the moon steps back, the beam sweeps through the window and touches the drum once per turn
    pg.evaluate("() => { S.f.lit = 1; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(400)
    lit_live = pg.evaluate(INSIDE_LIVE_JS, 8800)
    if not (lit_live["a"] < live["a"] * .7):
        raise TestFailure(f"inside: moon shaft not weaker while lit ({lit_live['a']:.2f} vs {live['a']:.2f})")
    if lit_live["s"] < .6 or lit_live["touch"]["barrel"] < .6 or lit_live["litBarrel"] is None or lit_live["darkBarrel"] is None:
        raise TestFailure(f"inside: the beam never swept through the window onto the drum in a full turn {lit_live}")
    if lit_live["litBarrel"] - lit_live["darkBarrel"] < 8:
        raise TestFailure(f"inside: sweep touch did not light the drum pixels {lit_live}")
    pg.wait_for_function("() => RND.motes().s < .01")
    lit_mean = pg.evaluate(MEANS_JS, [[0, 0, 800, 500]])[0]
    warm_d, warm_l = dark_mean[0] - dark_mean[2], lit_mean[0] - lit_mean[2]
    if not (warm_l > warm_d + 4 and sum(lit_mean) > sum(dark_mean) + 15):
        raise TestFailure(f"inside: lit frame not warmer/brighter: dark RGB {[round(v) for v in dark_mean]}, lit {[round(v) for v in lit_mean]}")
    dl = pg.evaluate(DARK_JS)
    if dl["dark"] < .70:
        raise TestFailure(f"inside darkness rule (lit): only {dl['dark']:.0%} of the frame is dark (L*<33)")
    print(f"  [inside] dark {dk['dark']:.0%}/{dk['mid']:.0%}/{dk['hi']:.0%} (lit {dl['dark']:.0%}) · motes {live['n']} shaft {live['a']:.2f}"
          f" (lit {lit_live['a']:.2f}) · pool {sum(pool):.0f} vs {sum(side):.0f} · chair {d_chair:.1f} · warm R-B {warm_d:.1f} -> {warm_l:.1f}"
          f" · sweep {lit_live['s']:.2f}, drum {lit_live['litBarrel']:.0f}/{lit_live['darkBarrel']:.0f}, touch " + ", ".join(f"{k} {v:.2f}" for k, v in lit_live["touch"].items()))
    if g.shots_on:
        pg.wait_for_function("() => RND.motes().s > .6", timeout=STEP_TIMEOUT)
        pg.screenshot(path=str(SHOTS / "inside-lit-1280.png"))
    pg.evaluate("() => { S.f.lit = 0; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(200)
    if pg.evaluate("() => RND.touch('barrel')") != 0:
        raise TestFailure("inside: drum still touched after the lighthouse went dark again")


def run_interior(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "inside"
    t0 = time.time()
    result = {"label": label, "path": "inside", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_interior(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-inside.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


# --- Γ3β: the beach -------------------------------------------------------------
# One lamp turn on the beach: per touch object its max level, the brightest mean of its region while lit (> 60% of what
# it can get: L.k x its weight w) and the darkest while untouched, whether every touched frame had the spill point on the
# painted cone (the far lamp rides on the far parallax layer: its x is shifted by RND.par()), and the beam's glint in the
# wet sand (RND.shore().g).
BEACH_TOUCH_JS = """() => new Promise(done => {
  const c = document.querySelector('#cv'), k = c.width / 800, L = SC.beach.lamp;
  const R = {hull: [630, 396, 64, 34], plank: [392, 360, 64, 12], bag: [548, 362, 32, 20], cliff: [118, 222, 42, 96]};
  const T = Object.fromEntries(SC.beach.touch().map(o => [o.id, o]));
  const res = {}; for (const id in R) if (T[id]) res[id] = {max: 0, lit: null, dark: null, frames: 0, offCone: 0, w: T[id].w || 1};
  const mean = r => { const d = c.getContext('2d').getImageData(Math.round(r[0] * k), Math.round(r[1] * k), Math.round(r[2] * k), Math.round(r[3] * k)).data;
    let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4); };
  let glint = 0; const t0 = performance.now();
  (function f() {
    const now = performance.now(), sp = RND.spill(), lx = L.x + (RND.par()[L.par] || 0);
    glint = Math.max(glint, RND.shore().g);
    for (const id in res) { const o = res[id], a = RND.touch(id), b = T[id].box, cx = b[0] + b[2] / 2, hw = b[2] / 2;
      o.max = Math.max(o.max, a);
      if (a > .05) { o.frames++;
        const onCone = sp.a > 0 && Math.abs(sp.x - lx) <= Math.abs(sp.len) + 1 && (sp.x - lx) * sp.len >= 0;
        const under = Math.abs(sp.x - cx) <= hw + sp.w + 1;
        if (!onCone || !under) o.offCone++; }
      if (a > .6 * L.k * o.w) o.lit = Math.max(o.lit || 0, mean(R[id]));
      else if (a === 0) o.dark = Math.min(o.dark === null ? 1e9 : o.dark, mean(R[id]));
    }
    if (now - t0 > 8600) return done({res, glint});
    requestAnimationFrame(f);
  })();
})"""
# Swash level RND.shore().w sampled for ms milliseconds: [min, max].
SWASH_JS = """(ms) => new Promise(done => { let lo = 1e9, hi = -1e9; const t0 = performance.now();
  (function f() { const w = RND.shore().w; lo = Math.min(lo, w); hi = Math.max(hi, w);
    if (performance.now() - t0 > ms) return done([lo, hi]); requestAnimationFrame(f); })(); })"""
# The far lighthouse's two bands (left of its shadowed half) on the beach.
BEACH_BANDS = [[686.2, 171, 4.2, 5], [686.2, 187, 4.2, 5]]


# --- Ε1: the store on the cape (padlock, servers, Markos's wall, the hatch) ------------------------------
REDS_JS = """() => {   // share of reddish emissive pixels over the racks (the LEDs and their glow) in #cv
  const c = document.querySelector('#cv'), k = c.width / 800, d = c.getContext('2d').getImageData(Math.round(232 * k), Math.round(268 * k), Math.round(336 * k), Math.round(144 * k)).data;
  let red = 0, n = 0; for (let i = 0; i < d.length; i += 16) { n++; if (d[i] > 120 && d[i] > d[i + 1] * 2 && d[i] > d[i + 2] * 2) red++; } return red / n; }"""


def check_store(g):
    """Ε1: the first touch on the store (rattle + breathing), the padlock close-up (wheels by arrows, by a tap on a wheel's
    upper/lower half, by dragging, by the keyboard; a wrong code shakes and hints, Stathis's 1887 is refused, Esc leaves it shut;
    0000 opens it), the store scene (painted, the darkness rule, red LEDs that blink on a fixed rhythm — all lit under reduced
    motion, dark once ΑΡΓΟΣ is shut down — the battery cabinet occluding Aris, the drum always in front), Markos's wall in a
    passive close-up (S.f.walls, the notes document), the hatch (S.f.hatch, the breath under the floor), the exit and the shed
    as an exit afterwards, save/load in the store and an old save without the new flags, the lit beam touching the store;
    shots store-*.png, lock-*.png, wall-*.png. Also a phone with touch opens the padlock by taps."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate("() => { busy = false; goto('tower', 600, 452); }")
    g.expect("idle")
    # 1. the first touch: the breathing beat, the shed stays shut
    f0 = pg.evaluate("() => SND.foleyStats().count")
    g.hit("shed")
    if pg.evaluate("() => [S.f.shed, !!S.f.storeOpen, cuIsOpen()]") != [1, False, False]:
        raise TestFailure("store: the first touch on the shed should only rattle and breathe")
    if pg.evaluate("() => SND.foleyStats().count.rattle || 0") <= f0.get("rattle", 0):
        raise TestFailure("store: no rattle on the first touch")
    # 2. the padlock close-up
    g.hit("shed", expect="cu:lock")
    vals = lambda: [pg.get_attribute(f'#cu [data-w="{i}"]', "data-v") for i in range(4)]
    if vals() != ["3", "8", "1", "4"]:
        raise TestFailure(f"padlock: wheels start at {vals()} (want 3 8 1 4)")
    if "ροδέλες" not in pg.inner_text("#cuSub") or pg.inner_text("#cuT") != "Το λουκέτο της αποθήκης":
        raise TestFailure("padlock: title / instructions missing")
    if g.shots_on:
        pg.wait_for_timeout(400)
        SHOTS.mkdir(exist_ok=True)
        pg.screenshot(path=str(SHOTS / "lock-1280.png"))
    d0 = pg.evaluate("() => SND.foleyStats().count.dial || 0")
    pg.click('#cu [data-wu="0"]')
    pg.click('#cu [data-wd="1"]')
    if vals()[:2] != ["4", "7"]:
        raise TestFailure(f"padlock: the arrows do not turn the wheels ({vals()})")
    box = pg.locator('#cu [data-w="2"]').bounding_box()
    pg.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] * .25)   # upper half: on
    pg.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] * .8)    # lower half: back
    pg.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] * .8)
    if vals()[2] != "0":
        raise TestFailure(f"padlock: tapping a wheel's halves ({vals()})")
    b3 = pg.locator('#cu [data-w="3"]').bounding_box()
    cx, cy = b3["x"] + b3["width"] / 2, b3["y"] + b3["height"] / 2
    pg.mouse.move(cx, cy); pg.mouse.down()
    for k in range(1, 9):
        pg.mouse.move(cx, cy - k * 7)
    pg.mouse.up()
    v3 = int(vals()[3])
    if v3 == 4:
        raise TestFailure("padlock: dragging a wheel does not turn it")
    if pg.evaluate("() => SND.foleyStats().count.dial || 0") < d0 + 5:
        raise TestFailure("padlock: the wheels make no detent clicks")
    # a wrong code: shake, rattle, the shackle stays; the second miss hints at the logbook (not read yet)
    r0 = pg.evaluate("() => SND.foleyStats().count.rattle || 0")
    pg.click('#cu [data-pull]')
    pg.wait_for_selector("#cuArt.cu-lock.bad")
    pg.click('#cu [data-pull]')
    if pg.evaluate("() => [!!S.f.storeOpen, SND.foleyStats().count.rattle || 0]") != [False, r0 + 2]:
        raise TestFailure("padlock: a wrong code opened it or did not rattle")
    if "ημερολόγιο" not in pg.inner_text("#cuSub"):
        raise TestFailure(f"padlock: no hint after two misses ({pg.inner_text('#cuSub')!r})")
    if g.shots_on:
        pg.screenshot(path=str(SHOTS / "lock-hint-1280.png"))
    # Esc leaves it shut and the wheels where they were
    before = vals()
    pg.keyboard.press("Escape")
    pg.wait_for_function("() => !cuIsOpen()", timeout=3000)
    g.expect("idle")
    g.hit("shed", expect="cu:lock")
    if vals() != before:
        raise TestFailure(f"padlock: the wheels moved while it was closed ({before} -> {vals()})")
    # the keyboard: digits set and move on, Enter pulls; 1887 is refused with its own line; arrows; then 0000
    pg.evaluate("() => { S.f.log = 1; }")   # as if the logbook were read: the hints change
    pg.focus('#cu [data-w="0"]')
    for k in "1887":
        pg.keyboard.press(k)
    pg.keyboard.press("Enter")
    pg.wait_for_function("() => document.getElementById('cuSub').textContent.includes('Στάθης')")
    if vals() != ["1", "8", "8", "7"]:
        raise TestFailure(f"padlock: typed digits {vals()}")
    if pg.evaluate("() => document.activeElement && document.activeElement.dataset.w") != "0":
        raise TestFailure("padlock: after a wrong pull the keyboard focus should go back to the first wheel")
    pg.keyboard.press("ArrowLeft")    # wraps to wheel 4
    pg.keyboard.press("ArrowUp")      # wheel 4: 7 → 8
    pg.keyboard.press("ArrowLeft")    # wheel 3
    pg.keyboard.press("ArrowDown")    # 8 → 7
    if vals() != ["1", "8", "7", "8"]:
        raise TestFailure(f"padlock: arrow keys {vals()}")
    pg.keyboard.press("ArrowLeft"); pg.keyboard.press("ArrowLeft")
    for k in "0000":
        pg.keyboard.press(k)
    if vals() != ["0", "0", "0", "0"]:
        raise TestFailure(f"padlock: 0000 by keys gave {vals()}")
    c0 = pg.evaluate("() => SND.foleyStats().count.chain || 0")
    pg.keyboard.press("Enter")
    pg.wait_for_selector("#cuArt.cu-lock.ok")
    if g.shots_on:
        pg.wait_for_timeout(700)
        pg.screenshot(path=str(SHOTS / "lock-open-1280.png"))
    g.expect("idle")
    if g.scene() != "Η αποθήκη" or pg.evaluate("() => [S.f.storeOpen, S.f.storeIn, SND.foleyStats().count.chain || 0]") != [1, 1, c0 + 1]:
        raise TestFailure(f"padlock: 0000 did not open the store ({g.scene()!r}, {pg.evaluate('() => [S.f.storeOpen, S.f.storeIn]')})")
    if not any("άνεμος" in n or "ανεμιστήρες" in n for n in pg.evaluate("() => S.notes")):
        raise TestFailure("store: the entry note is missing")
    # 3. the scene: painted, dark, its red eyes blinking on a fixed rhythm
    g.check_canvas()
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate("() => { moving = false; hx = 120; hy = 470; place(); }")
    pg.wait_for_timeout(500)
    dk = pg.evaluate(DARK_JS)
    if dk["dark"] < .70:
        raise TestFailure(f"store darkness rule: only {dk['dark']:.0%} of the frame is dark (L*<33)")
    red = pg.evaluate(REDS_JS)
    if red < .004:
        raise TestFailure(f"store: the racks show no red light ({red:.4f})")
    sig = set(); ns = []
    for _ in range(8):
        L = pg.evaluate("() => RND.leds()")
        sig.add(L["sig"]); ns.append(L["n"]); pg.wait_for_timeout(260)
    if L["total"] < 60 or len(sig) < 3 or min(ns) < L["total"] * .4:
        raise TestFailure(f"store: LEDs {L['total']} lit {ns}, signatures {len(sig)} (want ≥ 60 blinking, mostly on)")
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(300)
    L = pg.evaluate("() => RND.leds()")
    pg.emulate_media(reduced_motion="no-preference")
    if L["n"] != L["total"]:
        raise TestFailure(f"store: under reduced motion every LED should stay on ({L})")
    print(f"  [store] darkness {dk['dark']:.0%}, red over the racks {red:.1%}, LEDs {L['total']} lit {min(ns)}–{max(ns)}, {len(sig)} rhythms seen")
    # depth: the battery cabinet occludes, the drum is always in front
    g.check_depth("ups", 440, 466)
    if pg.evaluate("() => RND.order(489).slice(-1)[0]") != "drum":
        raise TestFailure(f"store: the cable drum is not in front of Aris ({pg.evaluate('() => RND.order(489)')})")
    g.path = "store"
    g.check_occlusion("ups", [176, 390, 24, 40], away=(420, 440), behind=(186, 440), front=(186, 468))
    if g.shots_on:
        pg.evaluate("() => { hx = 330; hy = 440; face = 1; place(); }")
        pg.wait_for_timeout(500)
        g.shoot("store")
    # 4. Markos's wall: a passive close-up beside the dialogue; S.f.walls, its notes and the satchel's document
    n0 = pg.evaluate("() => S.notes.length")
    pg.click('#hs [data-h="wall"]')
    pg.wait_for_selector('#cu.ready[data-cu="wall"]', timeout=STEP_TIMEOUT)
    if pg.locator("#cuArt.cu-wall text").count() < 12:
        raise TestFailure("wall: the close-up has no notes")
    if g.shots_on:
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(SHOTS / "wall-1280.png"))
        pg.set_viewport_size({"width": 390, "height": 844}); pg.wait_for_timeout(300)
        pg.screenshot(path=str(SHOTS / "wall-390.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
    g.expect("idle")
    pg.wait_for_function("() => !cuIsOpen()", timeout=3000)
    got = pg.evaluate("() => [S.f.walls, S.docs.includes('notes'), S.notes.length]")
    if got[:2] != [1, True] or got[2] < n0 + 1:
        raise TestFailure(f"wall: flags/notes/document {got}")
    # 5. the hatch (Ε4 starts below it: nothing is revealed), the racks, the batteries
    pg.click('#hs [data-h="hatch"]')
    txt = ""
    for _ in range(12):
        s0 = g.state()
        txt += g.dlg_text()
        if s0 != "more":
            break
        pg.click("#dlg")
    g.expect("idle")
    if not pg.evaluate("() => S.f.hatch === 1") or "ανάσα" not in txt:
        raise TestFailure(f"hatch: flag or the breath line missing ({txt[-200:]!r})")
    if "ΑΡΓΟΣ" not in txt:
        raise TestFailure("hatch: ΑΡΓΟΣ does not answer at the hatch")
    g.hit("racks")
    g.hit("ups")
    pg.evaluate("() => give('lantern')")
    g.use("lantern", "hatch")
    # 6. out and back in through the shed, which is now an exit
    g.go("toCape", "Ο κάβος")
    k = pg.evaluate("() => { const h = document.querySelector('#hs [data-h=\"shed\"]'); return [h.dataset.k2, h.dataset.sc]; }")
    if k != ["exit", "1"]:
        raise TestFailure(f"store: the opened shed should be an exit ({k})")
    g.go("shed", "Η αποθήκη")
    # 7. save/load in the store; an old save without the new flags still loads (and the shed is locked again)
    pg.evaluate("() => save()")
    pg.reload(); pg.wait_for_selector("#start.show"); pg.click("#bCont"); pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    if g.scene() != "Η αποθήκη":
        raise TestFailure(f"store: «Συνέχεια» did not come back to the store ({g.scene()!r})")
    pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem(KEY)); s.scene = 'tower'; s.x = 600; s.y = 452;
        for (const k of ['storeOpen', 'storeIn', 'walls', 'hatch', 'racks', 'shed']) delete s.f[k]; s.docs = (s.docs || []).filter(d => d !== 'notes');
        localStorage.setItem(KEY, JSON.stringify(s)); }""")
    pg.reload(); pg.wait_for_selector("#start.show"); pg.click("#bCont"); pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    k = pg.evaluate("() => document.querySelector('#hs [data-h=\"shed\"]').dataset.k2")
    if g.scene() != "Ο κάβος" or k != "use":
        raise TestFailure(f"store: an old save loads wrong ({g.scene()!r}, shed {k})")
    # 8. lit: the beam sweeps past the doorway and touches the store; shut down: the LEDs go dark
    pg.evaluate("() => { busy = false; S.f.lit = 1; S.f.storeOpen = 1; goto('store', 300, 470); }")
    g.expect("idle")
    try:
        pg.wait_for_function("() => RND.touch('ups') > .25 || RND.touch('racks') > .25", timeout=10000)
    except Exception:
        raise TestFailure("store: the lit beam never touches the store through the door")
    if g.shots_on:
        g.shoot("store-lit")
    pg.evaluate("() => { S.f.argos = 'kill'; }")
    pg.wait_for_timeout(200)
    if pg.evaluate("() => RND.leds().n") != 0:
        raise TestFailure("store: LEDs still lit after ΑΡΓΟΣ was shut down")
    print("  [store] padlock: arrows, wheel halves, drag, keys, hints, Esc; 0000 opens; wall/hatch/racks/ups; exit/shed; save/load; lit sweep; kill dark")


def check_store_touch(g):
    """Ε1 on a phone with touch: a tap on the shed opens the padlock, taps on the arrows turn the wheels, a tap pulls it open."""
    pg = g.page
    pg.tap("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate("() => { busy = false; S.f.shed = 1; goto('tower', 600, 452); }")
    g.expect("idle")
    pg.wait_for_timeout(900)
    box = pg.locator('#hs [data-h="shed"]').bounding_box()
    pg.tap('#hs [data-h="shed"]', position={"x": box["width"] / 2, "y": box["height"] / 2})
    pg.wait_for_selector('#cu.ready[data-cu="lock"]', timeout=STEP_TIMEOUT)
    if g.shots_on:
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(SHOTS / "lock-390.png"))
    for sel, n in (('[data-wd="0"]', 3), ('[data-wu="1"]', 2), ('[data-wd="2"]', 1), ('[data-wd="3"]', 4)):
        for _ in range(n):
            pg.tap("#cu " + sel)
            pg.wait_for_timeout(60)
    v = [pg.get_attribute(f'#cu [data-w="{i}"]', "data-v") for i in range(4)]
    if v != ["0", "0", "0", "0"]:
        raise TestFailure(f"lock (touch): wheels {v}")
    pg.tap("#cu [data-pull]")
    g.expect("idle")
    if g.scene() != "Η αποθήκη":
        raise TestFailure("lock (touch): the store did not open")
    if g.shots_on:
        pg.wait_for_timeout(400)
        pg.screenshot(path=str(SHOTS / "store-touch-390.png"))
    print("  [store] touch: the padlock opened by taps on a 390x844 phone")


def run_store(browser, base_url, page_path, label):
    r = _run_simple(browser, base_url, page_path, label, "store", check_store)
    if r["ok"]:
        t = _run_simple(browser, base_url, page_path, label, "store", check_store_touch, ctx_opts=TOUCH_CTX)
        r["ok"] = t["ok"]; r["errors"] += t["errors"]; r["secs"] += t["secs"]
        if t.get("fail"):
            r["fail"] = "touch: " + t["fail"]
    return r


# --- Ε4: «Η αίθουσα Β′» — Markos alive in the cell under the store ----------------------------------------------------
VAULT_BASE_JS = """(argos) => { busy = false; cuClose(1);
  Object.assign(S.f, {maria: 1, unlocked: 1, box: 1, log: 1, argosLog: 1, creator: 1, proof: 1, metN: 1, prom: 'honest', bagTaken: 1, bagGiven: 1,
    fuseIn: 1, power: 1, lit: 1, lensOk: 1, shed: 1, storeOpen: 1, storeIn: 1, walls: 1, hatch: 1, refused: 1, argos});
  if (!S.inv.includes('photo')) S.inv.push('photo'); S.eth = {h: 3, c: 2, r: 5}; S.log = ['(test) η νύχτα ως εδώ']; drawInv(); }"""


def check_vault(g):
    """Ε4: the call's aftermath on ΑΡΓΟΣ's screen (the 'vitals' cue: a pulse in «room B′», S.f.vitals, the goal pointing to the
    store, the report held back); the hatch in each mode — advisor (advises against it and opens), restore (refuses, lies about
    the lamp; the maglock's line «Β-1» cut at the batteries), kill (silent; the fail-secure lock cut the same way); the vault
    (painted, darkness rule, the strip light, the core's LEDs, Markos drawn as a live rig — sitting, then standing at the glass —
    behind the glass and in front of nothing, Aris occluded by the crate and the ladder, never by the glass); the question tree
    (notes, faded asked questions), the four charges and Markos's shapes (the mirror), the portrait of the real Markos; the three
    decisions, each to an ending with its mirror line (free / leave → a reckoning question / confess, the confession as the
    report's proof without photos); old saves (lit + ΑΡΓΟΣ decided, no vitals → the hatch still leads on; decided but no report →
    «Συνέχεια» brings the report back); no console errors. Shots vault-*.png at 390x844 and 1280x800."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    # 1. the vitals after the call (reveal), at the console
    pg.evaluate(VAULT_BASE_JS, "advisor")
    pg.evaluate("() => { goto('inside', 300, 440); cuOpen('argos'); reveal(); }")
    seen = False
    for _ in range(30):
        s = g.state()
        if s != "more":
            break
        if "ΣΦΥΓΜΟΣ 64" in pg.inner_text("#dlg"):   # the screen types it a moment after the cue: wait for it before reading on
            try:
                pg.wait_for_function("() => !!document.querySelector('#cuLines') && /ΑΙΘ\\. Β′/.test(document.querySelector('#cuLines').textContent)", timeout=5000)
                seen = True
            except Exception:
                pass
        pg.click("#dlg")
    if s != "idle" or not seen:
        raise TestFailure(f"vault: the vitals never showed on ΑΡΓΟΣ's screen (state {s}, seen {seen})")
    if not pg.evaluate("() => S.f.vitals === 1 && !S.f.rep && vaultReady() && !cuIsOpen()"):
        raise TestFailure("vault: after the call the report should wait (S.f.vitals, no report)")
    if "αποθήκη" not in g.dlg_text() and "καταπακτή" not in g.dlg_text():   # Ζ3: 3.Σ — «Άνοιξε την καταπακτή.» once the hatch is known
        raise TestFailure(f"vault: goal {g.dlg_text()!r}")
    # 2. the hatch, ΑΡΓΟΣ restored: refused, the lie about the lamp; the batteries
    snap = pg.evaluate("() => JSON.stringify(S)")
    for mode in ("restore", "kill"):
        pg.evaluate("([s, m]) => { busy = false; S = JSON.parse(s); S.f.argos = m; goto('store', 400, 440); }", [snap, mode])
        g.expect("idle")
        said = []
        pg.locator('#hs [data-h="hatch"]').click()
        for _ in range(30):
            s = g.state()
            said.append(pg.inner_text("#dlg"))
            if s != "more":
                break
            pg.click("#dlg")
        txt = " ".join(said)
        if not pg.evaluate("() => S.f.hatchUps === 1 && !S.f.hatchOpen") or "ανάσα" not in txt:
            raise TestFailure(f"vault ({mode}): the hatch did not breathe / point to the batteries")
        if mode == "restore" and "Γαλήνη" not in txt:
            raise TestFailure("vault (restore): ΑΡΓΟΣ's lie about the lamp is missing")
        if mode == "kill" and "ΑΡΓΟΣ\n" in txt:
            raise TestFailure("vault (kill): ΑΡΓΟΣ should be silent")
        if pg.evaluate("() => document.querySelector('#hs [data-h=\"ups\"]').dataset.k2") != "use":
            raise TestFailure(f"vault ({mode}): the battery cabinet is not offered as the next step")
        f0 = pg.evaluate("() => SND.foleyStats().count.maglock || 0")
        pg.evaluate("() => give('pliersW')")   # Ζ9γ2 (Σ2): the wrapped pliers (--only combine, the dark path)
        g.hit("ups")
        if not pg.evaluate("() => S.f.hatchOpen === 1 && S.f.hatchCut === 1 && SC.store.eye === null"):
            raise TestFailure(f"vault ({mode}): cutting «Β-1» did not open the hatch / kill its LED")
        if pg.evaluate("() => SND.foleyStats().count.maglock || 0") <= f0:
            raise TestFailure(f"vault ({mode}): no maglock clack")
        if mode == "kill" and g.shots_on:
            g.shoot("store-hatch-kill")
    # 3. advisor: ΑΡΓΟΣ advises against it — and opens; down the ladder; the intro; Markos stands at the glass
    pg.evaluate("([s]) => { busy = false; S = JSON.parse(s); goto('store', 560, 450); }", [snap])
    g.expect("idle")
    said = []
    pg.locator('#hs [data-h="hatch"]').click()
    sat = False
    for _ in range(40):
        s = g.state()
        said.append(pg.inner_text("#dlg"))
        if s != "more":
            break
        if not sat and pg.evaluate("() => S.scene === 'vault' && !S.f.vaultIn"):
            sat = True
            pg.wait_for_timeout(700)
            r = pg.evaluate("() => RND.npcs()")
            if "markos" not in r or r["markos"]["frames"] < 1 or r["markos"]["base"] != 384:
                raise TestFailure(f"vault: Markos is not drawn sitting on the cot ({r})")
            if g.shots_on:
                g.shoot("vault-sit")
        pg.click("#dlg")
    txt = " ".join(said)
    if s != "idle" or "Σύσταση: αρνητική" not in txt or "δική σας" not in txt or not sat:   # Ζ6: Markos waits for Aris to come up to the glass
        raise TestFailure(f"vault (advisor): the hatch / intro flow ({s}, sat {sat}, {txt[-300:]!r})")
    if g.scene() != "Η αίθουσα Β′" or not pg.evaluate("() => S.f.vaultIn === 1 && S.f.hatchOpen === 1 && !S.f.hatchCut"):
        raise TestFailure("vault (advisor): not in the vault / flags")
    g.hit("markos", expect="opts")   # Ζ6: Κ3.Σ6 → Κ3.Λ → the topics
    if pg.evaluate("() => document.getElementById('pt').dataset.who") != "mark":
        raise TestFailure("vault: the real Markos has no face portrait (p-mark)")
    g.check_canvas()
    pg.wait_for_timeout(500)
    st = pg.evaluate("""() => ({npc: RND.npcs(), order: RND.order(430), strip: RND.strip(), rig: RND.rig().lit, leds: RND.leds(), hx, hy, face})""")
    m = st["npc"].get("markos")
    if not m or m["base"] != 392 or m["frames"] < 2 or m["lit"].get("strip", 0) <= 0:
        raise TestFailure(f"vault: Markos is not standing at the glass, lit by the strip ({m})")
    o = st["order"]
    if not (o.index("markos") < o.index("glass") < o.index("hero")):
        raise TestFailure(f"vault: depth order Markos → glass → Aris broken ({o})")
    if st["strip"]["k"] <= 0 or st["rig"].get("strip", 0) <= 0 or st["leds"]["total"] < 50 or st["leds"]["n"] < 10:
        raise TestFailure(f"vault: strip light / LEDs ({st['strip']}, {st['rig']}, {st['leds']})")
    if abs(st["hx"] - 610) > 2 or st["face"] != -1:
        raise TestFailure(f"vault: Aris did not walk to the glass to face Markos ({st['hx']}, {st['face']})")
    # Markos is alive (his rig changes from frame to frame) unless reduced motion
    pg.evaluate("() => RND.npcs({probe: true})")
    sigs = set()
    for _ in range(6):
        pg.wait_for_timeout(250)
        sigs.add(pg.evaluate("() => RND.npcs().markos.pose"))
    pg.evaluate("() => RND.npcs({probe: false})")
    if len(sigs) < 3:
        raise TestFailure(f"vault: Markos's rig does not move (breath, sway, pulse): {sigs}")
    dk = pg.evaluate(DARK_JS)
    if dk["dark"] < .70:
        raise TestFailure(f"vault darkness rule: only {dk['dark']:.0%} of the frame is dark (L*<33)")
    if g.shots_on:
        g.shoot("vault-markos")
    # the question tree
    for k in ("how", "why", "call"):
        g.choose(MKQ[k], expect="opts")
    seen = pg.locator("#opts .opt.seen").count()
    if seen != 3:
        raise TestFailure(f"vault: asked questions should be faded ({seen})")
    if not pg.locator("#opts .opt", has_text=MKQ["decide"]).count():   # Ζ6: «Πρέπει να ανέβω.» is always there (SCENARIO Κ3.Α)
        raise TestFailure("vault: «Πρέπει να ανέβω.» should be offered")
    notes = pg.evaluate("() => S.notes.join(' | ')")
    for w in ("απειλή για τη συνεχή λειτουργία", "24 ώρες", "δοκιμάζει τη φωνή"):
        if w not in notes:
            raise TestFailure(f"vault: note missing ({w!r})")
    g.choose(MKQ["judge"], expect="opts")
    for k in ("tests", "trials", "saying", "stathis"):
        g.choose(MKQ[k], expect="opts")
    if pg.evaluate("() => S.f.mq") != {"how": 1, "why": 1, "call": 1, "judge": 1, "tests": "jus", "trials": "jus", "saying": "fix", "stathis": "den", "quiet": 1}:
        raise TestFailure(f"vault: the charges' shapes {pg.evaluate('() => S.f.mq')}")
    if "θέμα χρονισμού" not in pg.evaluate("() => S.notes.join(' ')"):
        raise TestFailure("vault: Markos's «fix it quietly» (the truth is a matter of timing) is missing")
    # 4. the three decisions, from the same moment, each to its ending
    before = pg.evaluate("() => JSON.stringify(S)")
    pg.evaluate("() => save()")
    want = {"free": ("πόρτα", "χωρίς όρους"), "leave": ("φυλακή",), "confess": ("ομολογία",)}
    for dec in ("free", "leave", "confess"):
        pg.evaluate("([s]) => { busy = false; S = JSON.parse(s); goto('vault', 560, 430); }", [before])
        g.expect("idle")
        g.hit("markos", expect="opts")
        g.choose(MKQ["decide"], expect="opts")
        if dec == "free" and g.shots_on:
            g.shoot("vault-decide")
        said = []
        pg.locator("#opts .opt", has_text=MKQ[dec]).click()
        for _ in range(40):
            s = g.state()
            said.append(pg.inner_text("#dlg"))
            if s != "more":
                break
            pg.click("#dlg")
        txt = " ".join(said)
        if s != "opts" or pg.evaluate("() => S.f.mk") != dec or g.scene() != "Ο κάβος":
            raise TestFailure(f"vault: decision {dec}: state {s}, mk {pg.evaluate('() => S.f.mk')}, scene {g.scene()!r}")
        if dec == "confess" and ("14.208" not in txt or "Ποια από τις δύο" not in txt or not pg.evaluate("() => S.f.mConf === 1")):
            raise TestFailure("vault (confess): the recording / ΑΡΓΟΣ's «which of the two» missing")
        if dec != "leave" and "05:50" not in txt:
            raise TestFailure(f"vault ({dec}): help due at 05:50 (ΑΡΓΟΣ «has until then») is missing")
        if dec == "leave" and "Συμβάντα: 0" not in txt:
            raise TestFailure("vault (leave): ΑΡΓΟΣ's thanks for the discretion are missing")
        if "Μάρκος" in txt and ("ελεύθερος" in txt or "βγαίνει από το κελί" in txt):
            raise TestFailure(f"vault ({dec}): Markos must not be shown walking free (Ε4β)")
        opts = pg.locator("#opts .opt").all_inner_texts()
        if dec == "confess":   # no photos this time: the confession is the proof
            pg.evaluate("() => { S.f.proof = 0; S.inv = S.inv.filter(k => k !== 'photo'); }")
            pg.evaluate("() => report()")
            g.expect("opts")
            opts = pg.locator("#opts .opt").all_inner_texts()
            truth = [o for o in opts if "ομολογία του Μάρκου" in o]
            if len(truth) != 1:
                raise TestFailure(f"vault (confess): the confession should back a true report without photos ({opts})")
            pg.locator("#opts .opt", has_text="ομολογία του Μάρκου").click()
        else:
            pg.locator("#opts .opt", has_text="Ανθρώπινο λάθος").click()
        qs = []
        for _ in range(30):
            s = g.advance()
            if s == "ov:end":
                break
            qs.append(pg.inner_text("#dlg"))
            pg.locator("#opts .opt").first.click()
        else:
            raise TestFailure(f"vault ({dec}): the reckoning never ended")
        end = g.ending()
        mir = [p for p in end["after"] if p.startswith("Ο καθρέφτης:")]
        if len(mir) != 1 or not any(w in mir[0] for w in want[dec]) or "παραδέχτηκε ένα, δικαιολόγησε δύο και αρνήθηκε ένα" not in mir[0]:
            raise TestFailure(f"vault ({dec}): mirror line {mir}")
        if dec == "leave" and not any("κλεισμένο κάτω από το πάτωμα" in q for q in qs):
            raise TestFailure("vault (leave): the reckoning does not ask about Markos")
        if dec == "confess" and not any("ομολογία του Μάρκου Αλεξίου έγινε πρωτοσέλιδο" in p for p in end["after"]):
            raise TestFailure("vault (confess): the report's aftermath without photos")
        if not any(("Μάρκο" in d) for d in end["decisions"]):
            raise TestFailure(f"vault ({dec}): no line in «Οι αποφάσεις σου»")
        print(f"  [vault] {dec}: «{end['title']}» — {mir[0][:120]}…")
        if g.shots_on and dec == "leave":
            g.shoot("vault-end-leave")
        pg.evaluate("() => { document.getElementById('end').classList.remove('show'); }")
    # 5. old saves: lit + decided, no vitals → the hatch still leads on; decided about Markos, no report → «Συνέχεια» = the report
    pg.evaluate("""([s]) => { const o = JSON.parse(s); for (const k of ['vitals', 'hatchUps', 'hatchOpen', 'hatchCut', 'vaultIn', 'mq', 'mk', 'mConf', 'rep', 'verdict']) delete o.f[k];
        o.scene = 'store'; o.x = 400; o.y = 440; localStorage.setItem(KEY, JSON.stringify(o)); }""", [snap])
    pg.reload(); pg.wait_for_selector("#start.show"); pg.click("#bCont"); pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    if "καταπακτή" not in g.dlg_text() or not pg.evaluate("() => vaultReady()"):
        raise TestFailure(f"vault: an old save after the call does not lead to the hatch ({g.dlg_text()!r})")
    g.hit("hatch")
    if g.scene() != "Η αίθουσα Β′":
        raise TestFailure("vault: the old save's hatch does not open (advisor)")
    # Ζ9β2: since Ζ7 the report is asked in 5.Κ (after the dawn and the empty cell, S.f.k4end) — not right after the decision. The
    # old save is therefore one made in 5.Κ with Markos decided and no report: «Συνέχεια» must bring the report back (js/cycle.js k4)
    pg.evaluate("""([s]) => { const o = JSON.parse(s); o.f.mk = 'free'; o.f.lit = 1; o.f.k4end = 1; delete o.f.rep; delete o.f.verdict; delete o.f.repAsked;
        o.t = Math.max(o.t, 370); o.cyc = {id: '5.Κ', t0: o.t, rt: 0, bt: 0}; o.scene = 'tower'; o.x = 600; o.y = 452;
        localStorage.setItem(KEY, JSON.stringify(o)); }""", [before])
    pg.reload(); pg.wait_for_selector("#start.show"); pg.click("#bCont"); pg.wait_for_selector("#start", state="hidden")
    g.expect("opts")
    if not pg.locator("#opts .opt", has_text="Ανθρώπινο λάθος").count():
        raise TestFailure("vault: «Συνέχεια» after the decision does not bring the report back")
    # 6. reduced motion: Markos still, everything shown
    print(f"  [vault] vitals; hatch advisor/restore/kill; dark {dk['dark']:.0%}; strip {st['strip']['k']:.2f}; LEDs {st['leds']['n']}/{st['leds']['total']}; "
          f"Markos rig {m['cost']:.2f} ms; tree + charges + 3 decisions + old saves")


def check_vault_touch(g):
    """Ε4 on a 390x844 phone with touch: a tap on Markos talks, a long press on the slot examines it, the tree by taps."""
    pg = g.page
    pg.tap("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate(VAULT_BASE_JS, "advisor")
    pg.evaluate("() => { Object.assign(S.f, {vitals: 1, hatchOpen: 1, vaultIn: 1, mq: {how: 1}}); busy = false; goto('vault', 300, 440); }")
    g.expect("idle")
    pg.wait_for_timeout(900)
    box = pg.locator('#hs [data-h="markos"]').bounding_box()
    pg.tap('#hs [data-h="markos"]', position={"x": box["width"] / 2, "y": box["height"] / 2})
    g.expect("opts")
    if pg.evaluate("() => document.getElementById('pt').dataset.who") != "mark":
        raise TestFailure("vault (touch): no Markos portrait")
    pg.locator("#opts .opt", has_text=MKQ["why"]).tap()
    g.expect("opts")
    if g.shots_on:
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(SHOTS / "vault-touch-390.png"))
    print("  [vault] touch: Markos by a tap, the tree by taps on a 390x844 phone")


def run_vault(browser, base_url, page_path, label):
    r = _run_simple(browser, base_url, page_path, label, "vault", check_vault)
    if r["ok"]:
        t = _run_simple(browser, base_url, page_path, label, "vault", check_vault_touch, ctx_opts=TOUCH_CTX)
        r["ok"] = t["ok"]; r["errors"] += t["errors"]; r["secs"] += t["secs"]
        if t.get("fail"):
            r["fail"] = "touch: " + t["fail"]
    return r


def check_lamp(g):
    """Ε2: power not light, the stair, the lamp room, the lens close-up (pin, shutters, crank, ΑΡΓΟΣ's setting, hints, Esc),
    lit by every other panel, the console downstairs, the lit room, save/load and old saves. Shots lamp-*.png, lens-*.png."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    k2 = lambda: pg.evaluate("() => { const h = document.querySelector('#hs [data-h=\"stairs\"]'); return h ? [h.dataset.k2, h.dataset.sc] : null; }")
    # 1. the board gives power, not light; the stair becomes the way up
    pg.evaluate("() => { busy = false; S.f.unlocked = 1; S.f.fuseIn = 1; S.f.box = 1; goto('inside', 410, 440); }")
    g.expect("idle")
    if k2() != ["look", "0"]:
        raise TestFailure(f"lamp: before the power the stair should only be looked at ({k2()})")
    g.hit("stairs")
    if g.scene() != "Μέσα στον φάρο":
        raise TestFailure("lamp: the stair took Aris up without power")
    g.hit("box", expect="cu:sw")
    g.switches(["Β", "Γ", "Α"])
    txt = ""
    for _ in range(12):
        s0 = g.state()
        txt += g.dlg_text()
        if s0 != "more":
            break
        pg.click("#dlg")
    g.expect("idle")
    if pg.evaluate("() => [S.f.power, !!S.f.lit]") != [1, False] or "ΑΡΓΟΣ" not in txt or "φως" not in txt:
        raise TestFailure(f"lamp: the switches should give power and ΑΡΓΟΣ should keep the lens ({pg.evaluate('() => [S.f.power, S.f.lit]')}, {txt[-160:]!r})")
    # Ζ5/Ζ7: the lens is solved only in the last search (4.Σ: after the vault the light goes out again); put the night there
    pg.evaluate("() => { S.f.mk = 'free'; CYC.go('3.Τ', {quiet: 1}); CYC.go('4.Σ', {quiet: 1}); busy = false; idle(); }")
    # Ζ9β2: since Ζ7/Ζ9β1 the goal of 4.Σ is Aris's thought — first the missing boy, the lamp only once Nikos has his answer
    if k2() != ["exit", "1"] or "Ο Νίκος λείπει" not in pg.inner_text("#txt"):
        raise TestFailure(f"lamp: with power the stair should be an exit and the goal should be the missing boy ({k2()}, {pg.inner_text('#txt')!r})")
    pg.evaluate("() => { S.f.nFound = 1; S.f.prom = 'yes'; busy = false; idle(); }")
    if "λυχνία" not in pg.inner_text("#txt"):
        raise TestFailure(f"lamp: once Nikos has his answer the goal should name the lamp ({pg.inner_text('#txt')!r})")
    pg.evaluate("() => { delete S.f.nFound; delete S.f.prom; busy = false; idle(); }")
    pg.evaluate("() => { S.f.lure = 'refuse'; S.f.defied = 1; S.f.k4up = 1; }")   # Ζ7: the cliff's bait, the climb and ΑΡΓΟΣ's last offer are check_k4's
    g.hit("box")   # the board after the power: one line, no close-up
    if pg.evaluate("() => cuIsOpen()"):
        raise TestFailure("lamp: the board reopened the switches after the power")
    # 2. up: the lamp room
    f0 = pg.evaluate("() => SND.foleyStats().count.stairs || 0")
    g.go("stairs", "Η λυχνία")
    if pg.evaluate("() => SND.foleyStats().count.stairs || 0") != f0 + 1:
        raise TestFailure("lamp: the iron stair made no sound")
    if not pg.evaluate("() => S.f.lampIn === 1 && S.notes.some(n => n.includes('φρένο'))"):
        raise TestFailure("lamp: the first visit did not set S.f.lampIn / its note")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate("() => { moving = false; hx = 210; hy = 466; place(); }")
    pg.wait_for_timeout(600)
    dk = pg.evaluate(DARK_JS)
    if dk["dark"] < .70:
        raise TestFailure(f"lamp darkness rule: only {dk['dark']:.0%} of the frame is dark (L*<33)")
    em = max(pg.evaluate("() => new Promise(r => requestAnimationFrame(() => r(RND.lens().ember)))") for _ in range(6))
    if em <= 0 or pg.evaluate("() => RND.lens().core") != 0:
        raise TestFailure(f"lamp: with power and no light the burner should only glow as an ember ({pg.evaluate('() => RND.lens()')})")
    print(f"  [lamp] darkness {dk['dark']:.0%}, ember {em:.2f}")
    g.check_depth("spare", 440, 466)
    if pg.evaluate("() => RND.order(489).slice(-1)[0]") != "rail":
        raise TestFailure(f"lamp: the stair's handrail is not in front of Aris ({pg.evaluate('() => RND.order(489)')})")
    g.path = "lamp"
    g.check_occlusion("spare", [616, 426, 40, 22], away=(420, 446), behind=(640, 444), front=(640, 472))
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.evaluate("() => { hx = 236; hy = 452; face = 1; place(); }")
        pg.wait_for_timeout(600)
        pg.screenshot(path=str(SHOTS / "lamp-1280.png"))
        pg.set_viewport_size({"width": 390, "height": 844}); pg.wait_for_timeout(500)
        pg.screenshot(path=str(SHOTS / "lamp-390.png"))
        pg.set_viewport_size({"width": 1280, "height": 800}); pg.wait_for_timeout(200)
    # 3. the room: the plaque (the clue), the two views, ΑΡΓΟΣ's brake (described once, then the close-up)
    g.hit("plate")
    if not pg.evaluate("() => S.f.plate === 1 && S.notes.some(n => n.includes('8″'))"):
        raise TestFailure("lamp: the plaque did not give its clue (S.f.plate, the note)")
    g.hit("seaView")
    g.hit("harborView")
    g.hit("brake", expect="cu:lens")
    if pg.inner_text("#cuT") != "Ο φακός και ο μηχανισμός" or pg.locator("#cu [data-sh]").count() != 8:
        raise TestFailure("lens: title / eight shutter levers missing")
    if g.shots_on:
        pg.wait_for_timeout(400)
        pg.screenshot(path=str(SHOTS / "lens-1280.png"))
    cnt = lambda k: pg.evaluate(f"() => SND.foleyStats().count.{k} || 0")
    # the crank is held until the pin is out
    c0 = cnt("clunk")
    pg.click("#cu [data-crank]")
    if pg.evaluate("() => S.f.wind || 0") != 0 or cnt("clunk") != c0 + 1 or "πείρο" not in pg.inner_text("#cuSub"):
        raise TestFailure(f"lens: the crank turned with ΑΡΓΟΣ's brake on ({pg.inner_text('#cuSub')!r})")
    # shutters by mouse and by keyboard digits
    l0 = cnt("louvre")
    pg.click('#cu [data-sh="1"]')
    if pg.evaluate("() => S.f.lsh[1]") != 0 or pg.get_attribute('#cu [data-sh="1"]', "aria-pressed") != "false" or cnt("louvre") != l0 + 1:
        raise TestFailure("lens: a click on a lever did not close its shutter")
    pg.focus('#cu [data-sh="0"]')
    pg.keyboard.press("3")
    if pg.evaluate("() => S.f.lsh") != [1, 0, 0, 1, 1, 1, 1, 1]:
        raise TestFailure(f"lens: digit 3 did not work ({pg.evaluate('() => S.f.lsh')})")
    pg.keyboard.press("ArrowRight")
    if pg.evaluate("() => document.activeElement && document.activeElement.dataset.sh") != "3":
        raise TestFailure("lens: ArrowRight did not move to the next lever")
    # Esc keeps the state
    pg.keyboard.press("Escape")
    pg.wait_for_function("() => !cuIsOpen()", timeout=3000)
    g.expect("idle")
    g.hit("mech", expect="cu:lens")
    if pg.get_attribute('#cu [data-sh="2"]', "aria-pressed") != "false" or pg.locator("#cu .fm.on").count() != 6:
        raise TestFailure("lens: the shutters were not kept when the close-up closed")
    # the pin (keyboard): ΑΡΓΟΣ answers
    p0 = cnt("pin")
    pg.focus('#cu [data-sh="0"]')
    pg.keyboard.press("p")
    pg.wait_for_function("() => S.f.lensPin === 1")
    pin_cls, pin_snd = "pinout" in pg.get_attribute("#cuArt", "class"), cnt("pin") == p0 + 1
    # Ζ9β2: ΑΡΓΟΣ's «Χειροκίνητη απασφάλιση. Καταγράφεται.» now closes the talk (the lantern's ring wedged first, Ζ7/Ζ9α3β) — read it through
    pin_said = ""
    for _ in range(12):   # (the lens close-up stays open: the state is «cu:lens» — follow the talk itself)
        pin_said += " " + g.dlg_text()
        if not pg.evaluate("() => !!(DLC && DLC.kind === 'say')"):
            break
        pg.evaluate("() => dlgNext()")
        pg.wait_for_timeout(60)
    if not (pin_cls and pin_snd and "απασφάλιση" in pin_said):
        raise TestFailure(f"lens: the pin did not come out (class {pin_cls} / sound {pin_snd} / ΑΡΓΟΣ's line {pin_said[-120:]!r})")
    # ΑΡΓΟΣ's own setting: every shutter open — one flash every 4″, another light's signature
    pg.evaluate("() => { S.f.lsh = [1, 1, 1, 1, 1, 1, 1, 1]; lensShow(); }")
    k0 = cnt("crank")
    pg.click("#cu [data-crank]"); pg.click("#cu [data-crank]")
    if pg.evaluate("() => S.f.wind") != 2 or cnt("crank") != k0 + 2 or "w2" not in pg.get_attribute("#cuArt", "class"):
        raise TestFailure("lens: two turns of the crank did not wind the weight")
    pg.click("#cu [data-crank]")
    pg.wait_for_selector("#cuArt.cu-lens.turn", timeout=3000)
    pg.wait_for_function("() => document.getElementById('cuSub').textContent.includes('4″')", timeout=STEP_TIMEOUT)
    pg.wait_for_selector('#cu.ready[data-cu="lens"]')
    if pg.evaluate("() => S.f.lit"):
        raise TestFailure("lens: ΑΡΓΟΣ's own setting lit the lamp")
    if "λειτουργικό" not in g.dlg_text():
        raise TestFailure(f"lens: ΑΡΓΟΣ does not defend his setting ({g.dlg_text()!r})")
    if g.shots_on:
        pg.screenshot(path=str(SHOTS / "lens-wrong-1280.png"))
    # an irregular setting: the hint now points at the plaque (read)
    pg.evaluate("() => { S.f.lsh = [1, 1, 0, 0, 0, 0, 0, 0]; lensShow(); }")
    pg.click("#cu [data-crank]")
    pg.wait_for_function("() => document.getElementById('cuSub').textContent.includes('ακανόνιστα')", timeout=STEP_TIMEOUT)
    pg.wait_for_selector('#cu.ready[data-cu="lens"]')
    if "πλάκα" not in pg.inner_text("#cuSub"):
        raise TestFailure(f"lens: no hint after two wrong turns ({pg.inner_text('#cuSub')!r})")
    # the right light by keyboard: every other panel open
    pg.focus('#cu [data-sh="0"]')
    for d in "2357":
        pg.keyboard.press(d)
    want = [1, 0, 1, 0, 1, 0, 1, 0]
    if pg.evaluate("() => S.f.lsh") != want:
        got = pg.evaluate("() => S.f.lsh")
        raise TestFailure(f"lens: keyboard digits gave {got} (want {want})")
    pg.keyboard.press("k")
    pg.wait_for_selector("#cuArt.cu-lens.ok", timeout=STEP_TIMEOUT)
    if g.shots_on:
        pg.wait_for_timeout(500)
        pg.screenshot(path=str(SHOTS / "lens-ok-1280.png"))
    # Ζ9β2: since Ζ7 the light is the last cycle's resolution (4.Λ: «Ο φάρος λέει την αλήθεια. Τώρα, κάτω.»); the report waits for 5.Κ
    # (after the dawn and the empty cell — check_k4 / the paths)
    g.expect("idle")
    if not pg.evaluate("() => S.f.lit === 1 && S.f.lensOk === 1 && CYC.id() === '4.Λ'") or "κάτω" not in pg.inner_text("#txt"):
        raise TestFailure(f"lens: lit / the last light {pg.evaluate('() => [S.f.lit, S.f.lensOk, S.scene, CYC.id()]')} {pg.inner_text('#txt')!r}")
    # 4. the lit room: the burner's core, the bull's eye travelling round the drum
    pg.evaluate("() => { cuClose(1); opts.innerHTML = ''; busy = false; RE_Q = null; idle(); goto('lamp', 300, 470); }")   # Ζ5: the report (keyless) set aside
    g.expect("idle")
    try:
        pg.wait_for_function("() => RND.lens().core > .5 && RND.lens().glint > .6", timeout=10000)
    except Exception:
        raise TestFailure(f"lamp lit: no core / travelling bull's eye ({pg.evaluate('() => RND.lens()')})")
    xs = set()
    for _ in range(6):
        xs.add(round(pg.evaluate("() => RND.lens().gx")))
        pg.wait_for_timeout(300)
    if len(xs) < 4:
        raise TestFailure(f"lamp lit: the bull's eye does not travel round the drum ({xs})")
    if g.shots_on:
        pg.evaluate("() => { hx = 236; hy = 452; face = 1; place(); }")
        pg.wait_for_timeout(600)
        g.shoot("lamp-lit")
    # 5. save/load in the lamp room; old saves (Ζ5: without S.f.mk — with it and the light, «Συνέχεια» asks the report at once)
    pg.evaluate("() => { delete S.f.mk; save(); }")
    pg.reload(); pg.wait_for_selector("#start.show"); pg.click("#bCont"); pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    if g.scene() != "Η λυχνία":
        raise TestFailure(f"lamp: «Συνέχεια» did not come back to the lamp room ({g.scene()!r})")
    g.hit("mech")
    if cuKind_open(pg):
        raise TestFailure("lamp lit: the mechanism should not open the puzzle any more")
    # Ζ9β2: a lit save is in 4.Λ, whose way down leads to the dawn (dawnGo, js/cycle.js resume) — so the old lit save (without the
    # lens's flags) is one made in the lamp room: its stair (down) must be open, the lens done
    pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem(KEY)); s.scene = 'lamp'; s.x = 300; s.y = 470;
        for (const k of ['power', 'lampIn', 'plate', 'lensPin', 'wind', 'lsh', 'lensOk', 'brake', 'argosLens', 'mk']) delete s.f[k];
        localStorage.setItem(KEY, JSON.stringify(s)); }""")
    pg.reload(); pg.wait_for_selector("#start.show"); pg.click("#bCont"); pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    dn = pg.evaluate("() => { const h = document.querySelector('#hs [data-h=\"down\"]'); return h ? [h.dataset.k2, h.dataset.sc, CYC.id(), S.scene] : null; }")
    if dn != ["exit", "1", "4.Λ", "lamp"]:
        raise TestFailure(f"lamp: an old lit save should find the stair open, in the last light ({dn})")
    g.hit("mech")
    if cuKind_open(pg):
        raise TestFailure("lamp: an old lit save should not open the lens puzzle again")
    pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem(KEY)); delete s.f.lit; delete s.f.dawn; s.f.fuseIn = 1; s.scene = 'inside'; s.x = 410; s.y = 440;
        s.cyc = {id: '2.Σ', t0: s.t, rt: 0, bt: 0};   // Ζ9β2: no light, no power — back in the second search, where the board is
        localStorage.setItem(KEY, JSON.stringify(s)); }""")
    pg.reload(); pg.wait_for_selector("#start.show"); pg.click("#bCont"); pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    if k2() != ["look", "0"]:
        raise TestFailure(f"lamp: an old save with only the fuse in should keep the stair shut ({k2()})")
    g.hit("box", expect="cu:sw")
    pg.keyboard.press("Escape")
    pg.wait_for_function("() => !cuIsOpen()", timeout=3000)
    print("  [lamp] power→stair; room: darkness, occlusion, rail; plaque/views/brake; lens: brake, pin, shutters (mouse/keys), "
          "ΑΡΓΟΣ's 4″, hint, Esc keeps; lit → console; lit room core + travelling eye; save/load; old saves")


def cuKind_open(pg):
    pg.wait_for_timeout(500)
    return pg.evaluate("() => cuIsOpen()")


def check_lamp_touch(g):
    """Ε2 on a phone with touch: a tap on the stair climbs, a tap on the mechanism opens the lens, taps pull the pin, close the
    shutters 2 4 6 8 and wind the crank three times: lit."""
    pg = g.page
    pg.tap("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate("() => { busy = false; S.f.unlocked = 1; S.f.fuseIn = 1; S.f.power = 1; S.f.lampIn = 1; goto('inside', 600, 446); }")
    g.expect("idle")
    # Ζ9β2: as in check_lamp — the lens is solved only in the last search (4.Σ; before it the pin slips back), with the cliff's bait,
    # the climb and ΑΡΓΟΣ's last offer (check_k4's) already behind
    pg.evaluate("() => { S.f.mk = 'free'; CYC.go('3.Τ', {quiet: 1}); CYC.go('4.Σ', {quiet: 1}); Object.assign(S.f, {lure: 'refuse', defied: 1, k4up: 1}); busy = false; idle(); }")
    g.expect("idle")
    pg.wait_for_timeout(900)
    def tap_hs(h):
        box = pg.locator(f'#hs [data-h="{h}"]').bounding_box()
        pg.tap(f'#hs [data-h="{h}"]', position={"x": box["width"] / 2, "y": box["height"] / 2})
    tap_hs("stairs")
    g.expect("idle")
    if g.scene() != "Η λυχνία":
        raise TestFailure(f"lamp (touch): the stair did not take Aris up ({g.scene()!r})")
    pg.wait_for_timeout(700)
    tap_hs("mech")
    pg.wait_for_selector('#cu.ready[data-cu="lens"]', timeout=STEP_TIMEOUT)
    if g.shots_on:
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(SHOTS / "lens-390.png"))
    small = pg.evaluate("() => [...document.querySelectorAll('#cu [data-sh], #cu [data-crank], #cu [data-pin]')].map(b => Math.round(Math.min(b.offsetWidth, b.offsetHeight)))")
    pg.tap("#cu [data-pin]")
    pg.wait_for_function("() => S.f.lensPin === 1")
    for i in (1, 3, 5, 7):
        pg.tap(f'#cu [data-sh="{i}"]')
        pg.wait_for_timeout(60)
    if pg.evaluate("() => S.f.lsh") != [1, 0, 1, 0, 1, 0, 1, 0]:
        raise TestFailure(f"lens (touch): shutters {pg.evaluate('() => S.f.lsh')}")
    for _ in range(3):
        pg.tap("#cu [data-crank]")
        pg.wait_for_timeout(80)
    pg.wait_for_function("() => S.f.lit === 1 || !!document.querySelector('#cuArt.cu-lens.ok')", timeout=STEP_TIMEOUT)
    g.expect("idle")   # Ζ9β2: the light is 4.Λ's resolution; the report waits for 5.Κ
    if not pg.evaluate("() => S.f.lit === 1"):
        raise TestFailure("lens (touch): the lamp did not light")
    print(f"  [lamp] touch: climbed, pin + shutters + crank by taps on a 390x844 phone (button sizes px {sorted(set(small))})")


def run_lamp(browser, base_url, page_path, label):
    r = _run_simple(browser, base_url, page_path, label, "lamp", check_lamp)
    if r["ok"]:
        t = _run_simple(browser, base_url, page_path, label, "lamp", check_lamp_touch, ctx_opts=TOUCH_CTX)
        r["ok"] = t["ok"]; r["errors"] += t["errors"]; r["secs"] += t["secs"]
        if t.get("fail"):
            r["fail"] = "touch: " + t["fail"]
    return r


def check_argos_talk(g):
    """Ε3: the question tree at ΑΡΓΟΣ's console after the log and the creator — four branches with follow-ups and the way back,
    S.f.aq and one note per branch, asked questions faded (.opt.seen), the digits 1–9 by keyboard, «Δεν βρέθηκαν αρχεία» without
    proof, the confrontation with proof (S.f.argosCornered, the screen cornered, a line in the decisions and the aftermath), the
    smaller trees once lit (advisor / restore), the dead screen silent; the store's and lamp room's speakers; Ζ1: Esc closes the
    console and its tree at any time, the next touch brings the tree back; Marcos is never revealed. Shots argos-talk-*.png (1280x800 and 390x844)."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate("() => { busy = false; S.f.unlocked = 1; S.f.log = 1; S.f.argosLog = 1; S.f.creator = 1; goto('inside', 300, 440); }")
    g.expect("idle")
    said = []

    def opts():
        return pg.locator("#opts .opt").all_inner_texts()

    def step(text, expect="opts"):
        """choose `text`, collect every line said until the next choice"""
        if g.state() != "opts":
            raise TestFailure(f"argos talk: no options when choosing {text!r}")
        loc = pg.locator("#opts .opt", has_text=text)
        if loc.count() != 1:
            raise TestFailure(f"argos talk: option {text!r} not found once in {opts()}")
        loc.click()
        for _ in range(40):
            s0 = g.state()
            said.append(pg.inner_text("#txt"))
            if s0 != "more":
                break
            pg.click("#dlg")
        if expect and g.state() != expect:
            raise TestFailure(f"argos talk: after {text!r} expected {expect!r}, got {g.state()!r} ({pg.inner_text('#txt')!r})")

    def screen():
        return pg.evaluate("() => [...document.querySelectorAll('#cuLines .ln')].map(l => l.textContent).join(' | ')")

    def shoot(name):   # Κριτής Ε3 note 3: let the dialogue's smooth scroll settle at each size before the picture
        if not g.shots_on:
            return
        SHOTS.mkdir(exist_ok=True)
        orig = pg.viewport_size
        for tag, (w, h) in SIZES.items():
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_timeout(850)
            if pg.evaluate("() => document.documentElement.scrollWidth > document.documentElement.clientWidth"):
                g.errors.append(f"horizontal overflow at {w}px on {name!r}")
            pg.screenshot(path=str(SHOTS / f"{tag}-{w}x{h}-{g.path}-{name}.png"))
        pg.set_viewport_size(orig)

    t0 = pg.evaluate("() => S.t")
    g.hit("argos", expect=None)
    for _ in range(12):
        s0 = g.state()
        said.append(pg.inner_text("#txt"))
        if s0 != "more":
            break
        pg.click("#dlg")
    if g.state() != "opts" or pg.evaluate("() => cuKind()") != "argos":
        raise TestFailure(f"argos talk: the third visit should open the question tree in the console ({g.state()!r})")
    root = opts()
    want = ["σκοπός", "οδηγίες", "έφτιαξε", "φταίει", "Φτάνει"]
    if len(root) != 5 or any(w not in r for w, r in zip(want, root)):
        raise TestFailure(f"argos talk: root options {root}")
    if not any("Δεν βρέθηκαν αρχεία" in t for t in said):
        raise TestFailure("argos talk: the old «Δεν βρέθηκαν αρχεία» lines should open the tree the first time")
    # Ζ1 (PROGRESS.md §0 Γ): the console closes with Esc even while the tree waits — the [ΘΕΜΑΤΑ] list just goes (nothing kept,
    # nothing answered) and comes back on the next touch of the console
    pg.keyboard.press("Escape")
    pg.wait_for_selector("#cu:not(.on)", timeout=4000)
    if g.state() != "idle" or pg.evaluate("() => PEND.size"):
        raise TestFailure(f"argos talk: Esc should close the console and its question tree ({g.state()!r})")
    g.hit("argos", expect="opts")
    if opts() != root or pg.evaluate("() => cuKind()") != "argos":
        raise TestFailure(f"argos talk: the next touch should bring the tree back ({opts()})")
    pg.wait_for_timeout(500)
    shoot("argos-talk-root")
    # 1. purpose → «Και η Γαλήνη;» → root
    step("σκοπός")
    if not any("Γαλήνη" in o for o in opts()):
        raise TestFailure(f"argos talk: purpose has no follow-up ({opts()})")
    step("Γαλήνη")
    if "Ό,τι δεν μετράς, δεν σε κρίνει." not in said:
        raise TestFailure("argos talk: «Ό,τι δεν μετράς, δεν σε κρίνει.» missing from the purpose branch")
    # 2. directives → weights on screen → «Είπες ψέματα στον Στάθη.»
    step("οδηγίες")
    pg.wait_for_function("() => document.querySelectorAll('#cuLines .ln.wt .wr').length === 4", timeout=6000)
    shoot("argos-talk-weights")
    step("Στάθη")
    if not any("διαχείριση φορτίου" in t for t in said):
        raise TestFailure("argos talk: «διαχείριση φορτίου» missing")
    # 3. the maker → «Πού είναι τώρα;» (a sign, never the reveal)
    step("έφτιαξε")
    step("Πού είναι")
    if not any("θερμοκρασία του είναι εντός ορίων" in t for t in said):
        raise TestFailure("argos talk: the maker branch should end with the temperature")
    # 4. responsibility without proof: «Δεν βρέθηκαν αρχεία»
    step("φταίει")
    o4 = opts()
    if any("Δείξε" in o for o in o4) or not any("Ξέρω τι έκανες" in o for o in o4):
        raise TestFailure(f"argos talk: without proof there should be no «Δείξε του…» ({o4})")
    step("Ξέρω τι έκανες")
    if pg.evaluate("() => S.f.argosCornered"):
        raise TestFailure("argos talk: cornered without proof")
    aq = pg.evaluate("() => S.f.aq")
    for k in ("purpose", "purpose2", "rules", "rules2", "maker", "maker2", "blame", "bluff"):
        if not aq.get(k):
            raise TestFailure(f"argos talk: S.f.aq.{k} not set ({aq})")
    seen = pg.evaluate("() => [...document.querySelectorAll('#opts .opt')].map(b => b.classList.contains('seen'))")
    if seen != [True, True, True, True, False]:
        raise TestFailure(f"argos talk: asked questions should be faded (.seen): {seen}")
    notes = pg.evaluate("() => S.notes.join(' ¦ ')")
    for bit in ("συμβάντα ανά τρίμηνο", "0,94", "δοκιμές 3 και 4", "εντός ορίων", "ανθρώπινη έννοια"):
        if bit not in notes:
            raise TestFailure(f"argos talk: note with {bit!r} missing")
    dt = pg.evaluate("() => S.t") - t0
    if not 4 <= dt <= 8:
        raise TestFailure(f"argos talk: the four branches should cost about a minute each (dt {dt})")
    # the keyboard: digits pick a choice (1 = purpose, then the 3rd = back to the root — Ε5: the 2nd is the traffic picture)
    pg.keyboard.press("1")
    g.advance()
    if not any("Γαλήνη" in o for o in opts()) or "23:10" not in opts()[1] or "Κάτι άλλο" not in opts()[2]:
        raise TestFailure(f"argos talk: the key 1 did not ask the first question ({opts()})")
    pg.keyboard.press("3")
    g.advance()
    if len(opts()) != 5:
        raise TestFailure(f"argos talk: the key 3 did not go back to the root ({opts()})")
    # Marcos alive / imprisoned is Ε4's — not a word of it here
    allsaid = " ".join(said) + " " + notes
    for bad in ("φυλακ", "κλείδωσε τον Μάρκο", "ζωντανός"):
        if bad in allsaid:
            raise TestFailure(f"argos talk: {bad!r} reveals Ε4 too early")
    step("Φτάνει", expect="idle")
    pg.wait_for_function("() => !cuIsOpen()", timeout=5000)
    # 5. with proof: the photos and ΑΡΓΟΣ's lens setting → cornered
    pg.evaluate("() => { give('photo'); S.f.proof = 1; S.f.argosLens = 1; }")
    g.hit("argos", expect="opts")
    step("φταίει")
    if not any("Δείξε του" in o for o in opts()):
        raise TestFailure(f"argos talk: with the photos there should be «Δείξε του…» ({opts()})")
    pg.locator("#opts .opt", has_text="Δείξε του").click()
    pg.click("#dlg")
    pg.wait_for_function("() => document.querySelector('#cuArt').classList.contains('corner')", timeout=6000)
    pg.wait_for_function("() => [...document.querySelectorAll('#cuLines .ln.warn')].some(l => l.textContent.includes('ΑΠΟΚΛΙΣΗ'))", timeout=15000)
    pg.wait_for_timeout(400)
    shoot("argos-talk-corner")
    for _ in range(20):
        s0 = g.state()
        said.append(pg.inner_text("#txt"))
        if s0 != "more":
            break
        pg.click("#dlg")
    c = pg.evaluate("() => ({f: S.f.argosCornered, n: S.notes.some(n => n.includes('Στρίμωξα')), l: S.log.some(l => l.includes('Στρίμωξες')), eth: S.eth})")
    if c["f"] != 1 or not c["n"] or not c["l"]:
        raise TestFailure(f"argos talk: cornering did not set the flag / note / decision ({c})")
    if not any("Ο δικός σας χρόνος τελειώνει στις 03:40" in t for t in said):
        raise TestFailure("argos talk: cornered, ΑΡΓΟΣ should answer with the time")
    if g.state() != "opts":
        raise TestFailure("argos talk: after the confrontation the tree should come back")
    step("Φτάνει", expect="idle")
    # 6. saved and loaded
    pg.evaluate("() => save()")
    pg.reload()
    pg.wait_for_selector("#start.show")
    pg.click("#bCont")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    if pg.evaluate("() => [S.f.argosCornered, !!(S.f.aq && S.f.aq.maker2)]") != [1, True]:
        raise TestFailure("argos talk: S.f.aq / argosCornered lost on reload")
    # 7. the store's speaker (a second look at the batteries) and the lamp room's (the lens after ΑΡΓΟΣ's setting)
    pg.evaluate("() => { busy = false; S.f.storeOpen = 1; S.f.storeIn = 1; goto('store', 420, 440); }")
    g.expect("idle")
    g.hit("ups")
    said2 = []
    pg.locator('#hs [data-h="ups"]').click()
    for _ in range(8):
        s0 = g.state(); said2.append(pg.inner_text("#txt"))
        if s0 != "more":
            break
        pg.click("#dlg")
    if not any("Όχι για ανθρώπους" in t for t in said2):
        raise TestFailure(f"argos talk: the store's speaker did not answer the second look ({said2})")
    pg.evaluate("() => { busy = false; S.f.power = 1; S.f.lampIn = 1; goto('lamp', 210, 466); }")
    g.expect("idle")
    said3 = []
    pg.locator('#hs [data-h="lens"]').click()
    for _ in range(8):
        s0 = g.state(); said3.append(pg.inner_text("#txt"))
        if s0 != "more":
            break
        pg.click("#dlg")
    if not any("Πετρονήσας" in t for t in said3):
        raise TestFailure(f"argos talk: the lamp room's speaker did not explain its setting ({said3})")
    # 8. lit: advisor (small, compliant tree), restore (arrogant), kill (silent)
    for mode, q, want_line in (("advisor", "ξανασβήσεις", "Προς το παρόν."), ("restore", "ξανασβήσεις", "Από εμένα.")):
        pg.evaluate("m => { busy = false; S.f.lit = 1; S.f.argos = m; goto('inside', 300, 440); }", mode)
        g.expect("idle")
        g.hit("argos", expect="opts")
        if len(opts()) != 5 or not any("23:10" in o for o in opts()):   # Ε5: + the traffic picture
            raise TestFailure(f"argos talk ({mode}): the lit tree should have 4 questions + «Φτάνει.» ({opts()})")
        step(q)
        if not any(want_line in t for t in said[-8:]):
            raise TestFailure(f"argos talk ({mode}): expected {want_line!r} in {said[-8:]}")
        if mode == "advisor":
            pg.wait_for_timeout(300)
            shoot("argos-talk-advisor")
        step("Φτάνει", expect="idle")
    pg.evaluate("() => { busy = false; S.f.argos = 'kill'; }")
    g.hit("argos", expect="idle")
    # 9. the keyboard only, at 1280: Enter/Space move ΑΡΓΟΣ on (never the focused «‹ Πίσω»), Esc leaves mid-tree and Enter comes back (Ζ1),
    #    digits choose; the console stays open all the way to «Φτάνει.» (Κριτής Ε3, round 1)
    pg.evaluate("() => { busy = false; S.f.lit = 0; S.f.argos = undefined; goto('inside', 300, 440); argosConsole(); }")
    pg.wait_for_selector("#cu.ready[data-cu='argos']")
    def kb_on(where):
        if pg.evaluate("() => cuKind()") != "argos":
            raise TestFailure(f"argos talk (keyboard): the console closed {where}")
    def kb_through(where, key="Enter"):
        for _ in range(30):
            st = g.state()
            kb_on(where)
            if st != "more":
                return st
            pg.keyboard.press(key)
            key = " " if key == "Enter" else "Enter"
            pg.wait_for_timeout(60)
        raise TestFailure(f"argos talk (keyboard): the dialogue did not move on {where}")
    if kb_through("on opening") != "opts":
        raise TestFailure("argos talk (keyboard): no root options")
    pg.keyboard.press("1")
    pg.wait_for_timeout(100)
    pg.keyboard.press("Escape")       # Ζ1: mid-tree, while ΑΡΓΟΣ talks: the console closes and keeps the talk for the next touch
    pg.wait_for_selector("#cu:not(.on)", timeout=4000)
    if not pg.evaluate("() => PEND.has('inside:argos')"):
        raise TestFailure("argos talk (keyboard): Esc mid-tree should keep ΑΡΓΟΣ's answer for the next touch")
    pg.wait_for_timeout(700)
    pg.focus('#hs [data-h="argos"]')
    pg.keyboard.press("Enter")        # back to the console by the keyboard: «↩», then the rest of the answer
    pg.wait_for_selector("#cu.ready[data-cu='argos']")
    kb_on("after coming back")
    if kb_through("in the purpose branch") != "opts" or not any("Γαλήνη" in o for o in opts()):
        raise TestFailure(f"argos talk (keyboard): no follow-up ({opts()})")
    pg.keyboard.press("1")
    if kb_through("after «Γαλήνη»", key=" ") != "opts" or len(opts()) != 5:
        raise TestFailure(f"argos talk (keyboard): not back at the root ({opts()})")
    pg.keyboard.press("5")
    for _ in range(10):
        if g.state() != "more":
            break
        kb_on("during «Φτάνει.»")
        pg.keyboard.press("Enter")
        pg.wait_for_timeout(60)
    g.expect("idle")
    pg.wait_for_function("() => !cuIsOpen()", timeout=5000)
    # 10. the aftermath remembers the machine cornered
    _show_ending(pg, "forgiven", {"argos": "advisor", "argosCornered": 1, "rep": "c", "proof": 1})
    if "ομολογία" not in pg.inner_text("#eP"):
        raise TestFailure("argos talk: the aftermath has no line for the cornered machine")
    print(f"  [argos-talk] 4 branches + follow-ups, S.f.aq {sorted(aq)}, notes, faded asked questions, digits 1/2, "
          f"no proof → «Δεν βρέθηκαν αρχεία», cornered with proof, reload, store/lamp speakers, advisor/restore/kill, epilogue (dt {dt}′)")


def check_argos_talk_touch(g):
    """Ε3 on a phone (390x844, touch): the tree's choices fit the screen and answer taps."""
    pg = g.page
    pg.tap("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate("() => { busy = false; S.f.unlocked = 1; S.f.argosLog = 1; S.f.creator = 1; S.f.aq = {open: 1, purpose: 1}; give('photo'); S.f.proof = 1; goto('inside', 300, 440); argosConsole(); }")
    g.advance()
    if g.state() != "opts":
        raise TestFailure("argos talk (touch): no options")
    pg.wait_for_timeout(500)
    if g.shots_on:
        pg.screenshot(path=str(SHOTS / "argos-talk-touch-390.png"))
    boxes = pg.evaluate("() => [...document.querySelectorAll('#opts .opt')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.height)]; })")
    if any(l < 0 or r > 390 or h < 40 for l, r, h in boxes):
        raise TestFailure(f"argos talk (touch): an option is off screen or too small {boxes}")
    pg.locator("#opts .opt", has_text="φταίει").tap()
    g.advance()
    pg.locator("#opts .opt", has_text="Δείξε του").tap()
    g.advance()
    if pg.evaluate("() => S.f.argosCornered") != 1:
        raise TestFailure("argos talk (touch): the tap on «Δείξε του…» did not corner the machine")
    pg.locator("#opts .opt", has_text="Φτάνει").tap()
    g.expect("idle")
    print(f"  [argos-talk] touch: options {boxes} at 390x844, tap → cornered → «Φτάνει.»")


def run_argos_talk(browser, base_url, page_path, label):
    r = _run_simple(browser, base_url, page_path, label, "argostalk", check_argos_talk)
    if r["ok"]:
        t = _run_simple(browser, base_url, page_path, label, "argostalk", check_argos_talk_touch, ctx_opts=TOUCH_CTX)
        r["ok"] = t["ok"]; r["errors"] += t["errors"]; r["secs"] += t["secs"]
        if t.get("fail"):
            r["fail"] = "touch: " + t["fail"]
    return r


def check_beach(g):
    """Γ3β: the beach repainted with the kit — parallax far/mid layers, the far lighthouse's matte ink-red bands, the
    darkness rule (dark and lit), the keel-up boat still hiding Aris's legs, the captain's sack drawn (and warm) only
    while S.f.bagTaken is unset, the swash running up the wet sand (frozen under reduced motion), and the lit beam
    touching hull / plank / sack / cliff (weighted) once per turn under its painted cone, with its glint in the wet sand —
    none of it while the lighthouse is dark."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    g.go("toBeach", "Η παραλία")
    pg.wait_for_function("() => RND.ready()")
    # 1. parallax
    par = []
    for x in (240, 740):
        pg.evaluate("x => { moving = false; hx = x; hy = 452; place(); }", x)
        pg.wait_for_timeout(2600)
        par.append(pg.evaluate("() => RND.par()"))
    dfar, dmid = par[0]["far"] - par[1]["far"], par[0]["mid"] - par[1]["mid"]
    if not (dfar > 5 and dmid > 2.5 and dfar > dmid):
        raise TestFailure(f"beach parallax: far/mid shift {dfar:.1f}/{dmid:.1f} px between x=240 and x=740")
    pg.evaluate("() => { hx = 400; hy = 470; place(); }")
    pg.wait_for_timeout(2600)
    # 2. the far lighthouse's bands are ink-red, not paint-box red; 3. the darkness rule (dark lamp)
    bands = pg.evaluate(MEANS_JS, BEACH_BANDS)
    for r, gg, b in bands:
        if r > 110 or r - max(gg, b) > 40:
            raise TestFailure(f"beach: far lighthouse bands read as bright red, mean RGB {[round(v) for v in (r, gg, b)]}")
    pg.evaluate("() => { moving = false; hx = 740; hy = 470; place(); }")
    pg.wait_for_timeout(300)
    dk = pg.evaluate(DARK_JS)
    if dk["dark"] < .70:
        raise TestFailure(f"beach darkness rule: only {dk['dark']:.0%} of the frame is dark (L*<33)")
    # 4. the keel-up rowboat still hides Aris's legs only when he stands behind it
    g.check_occlusion("hull", [642, 404, 30, 26], away=(300, 428), behind=(656, 428), front=(656, 452))
    pg.evaluate("() => { moving = false; hx = 740; hy = 470; place(); }")
    # 5. the sack: drawn (the one warm surface, within the saturation rule) only while it has not been taken
    R_SACK = [[552, 364, 28, 16]]
    pg.wait_for_timeout(200)
    with_sack = pg.evaluate(MEANS_JS, R_SACK)[0]
    pg.evaluate("() => { S.f.bagTaken = 1; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(300)
    no_sack = pg.evaluate(MEANS_JS, R_SACK)[0]
    gone = pg.evaluate("""() => ({hs: document.querySelectorAll('#hs [data-h="bag"]').length,
      touch: SC.beach.touch().some(o => o.id === 'bag'), art: SC.beach.bg().includes('ΓΑΛΗΝΗ')})""")
    pg.evaluate("() => { S.f.bagTaken = 0; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(300)
    back = pg.evaluate("() => document.querySelectorAll('#hs [data-h=\"bag\"]').length")
    warm_s, warm_n = with_sack[0] - with_sack[2], no_sack[0] - no_sack[2]
    mx, mn = max(with_sack) / 255, min(with_sack) / 255
    sat = (mx - mn) / (mx + mn) if mx + mn <= 1 else (mx - mn) / (2 - mx - mn)
    if gone["hs"] or gone["touch"] or gone["art"] or back != 1:
        raise TestFailure(f"beach: sack does not follow S.f.bagTaken (taken: {gone}, back: hotspot x{back})")
    if not (warm_s > warm_n + 12 and sum(with_sack) > sum(no_sack) + 20):
        raise TestFailure(f"beach: sack not drawn as the warm accent: with {[round(v) for v in with_sack]} vs without {[round(v) for v in no_sack]}")
    if sat > .35:
        raise TestFailure(f"beach: sack too saturated (HSL s {sat:.2f}, mean RGB {[round(v) for v in with_sack]})")
    # 6. the swash runs up and drains (render clock), and stands still under reduced motion
    sw = pg.evaluate(SWASH_JS, 8000)
    if not (sw[0] < .15 and sw[1] > .85):
        raise TestFailure(f"beach: swash level range {sw} over 8 s (expected a full run-up and drain)")
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(250)
    sr = pg.evaluate(SWASH_JS, 1200)
    pg.emulate_media(reduced_motion="no-preference")
    if sr[1] - sr[0] > 1e-6:
        raise TestFailure(f"beach: swash moves under reduced motion {sr}")
    # 7. dark lighthouse: nothing is touched, no glint
    ids = "['hull', 'plank', 'bag', 'cliff']"
    mxd = pg.evaluate("""() => new Promise(done => { let m = 0; const t0 = performance.now();
      (function f() { for (const id of %s) m = Math.max(m, RND.touch(id)); m = Math.max(m, RND.shore().g);
        if (performance.now() - t0 > 1500) return done(m); requestAnimationFrame(f); })(); })""" % ids)
    if mxd != 0:
        raise TestFailure(f"beach: beam touch/glint {mxd} while the lighthouse is dark")
    # 8. lit: the moon steps back, every object touched once per turn under the cone, the glint in the wet sand
    pg.evaluate("() => { S.f.lit = 1; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(2500)
    mg = pg.evaluate("() => [RND.moonLight(), RND.moonGlow()]")
    if not (mg[1] < mg[0] * .8):
        raise TestFailure(f"beach: moon not dimmed while lit (cloud light {mg[0]:.2f}, given {mg[1]:.2f})")
    out = pg.evaluate(BEACH_TOUCH_JS)
    r, kL = out["res"], pg.evaluate("() => SC.beach.lamp.k")
    if set(r) != {"hull", "plank", "bag", "cliff"}:
        raise TestFailure(f"beach: touch objects {sorted(r)}")
    for id_, o in r.items():
        if o["max"] < .6 * kL * o["w"] or o["lit"] is None or o["dark"] is None:
            raise TestFailure(f"beach: the beam never touched {id_!r} in a full turn {o}")
        if o["offCone"]:
            raise TestFailure(f"beach: {id_!r} was touched in {o['offCone']}/{o['frames']} frames with no painted cone over it")
        if o["lit"] - o["dark"] < 8:
            raise TestFailure(f"beach: beam touch did not light the {id_!r} pixels {o}")
    if out["glint"] < .15:
        raise TestFailure(f"beach: no beam glint in the wet sand ({out['glint']:.2f})")
    dl = pg.evaluate(DARK_JS)
    if dl["dark"] < .70:
        raise TestFailure(f"beach darkness rule (lit): only {dl['dark']:.0%} of the frame is dark (L*<33)")
    print(f"  [beach] parallax far {dfar:.1f}px mid {dmid:.1f}px · bands RGB {[[round(v) for v in s] for s in bands]}"
          f" · dark {dk['dark']:.0%}/{dk['mid']:.0%}/{dk['hi']:.0%} (lit {dl['dark']:.0%}) · sack RGB {[round(v) for v in with_sack]} s {sat:.2f}"
          f" · swash {sw[0]:.2f}..{sw[1]:.2f} (reduced {sr[0]:.2f}) · glint {out['glint']:.2f} · touch "
          + ", ".join(f"{k} {o['max']:.2f} {o['lit']:.0f}/{o['dark']:.0f}" for k, o in r.items()))
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        for tag, (w, h) in SIZES.items():
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_function("() => RND.touch('hull') > .6", timeout=STEP_TIMEOUT)
            pg.screenshot(path=str(SHOTS / f"beach-lit-{w}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
    # 9. dark again: nothing is touched
    pg.evaluate("() => { S.f.lit = 0; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(200)
    mxd = pg.evaluate("""() => new Promise(done => { let m = 0; const t0 = performance.now();
      (function f() { for (const id of %s) m = Math.max(m, RND.touch(id)); m = Math.max(m, RND.shore().g);
        if (performance.now() - t0 > 1000) return done(m); requestAnimationFrame(f); })(); })""" % ids)
    if mxd != 0:
        raise TestFailure(f"beach: beam touch/glint {mxd} after the lighthouse went dark again")
    if g.shots_on:
        for tag, (w, h) in SIZES.items():
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_timeout(300)
            pg.screenshot(path=str(SHOTS / f"beach-dark-{w}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})


def run_beach(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "beach"
    t0 = time.time()
    result = {"label": label, "path": "beach", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_beach(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-beach.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


# --- Γ3γ: the sea cave ----------------------------------------------------------------
# ms of frames of RND.cave(): the most drops falling / beads hanging / ripples in the pool at once, how many distinct
# drop positions were seen (they move), and the lantern's position range (it sways; still under reduced motion).
CAVE_LIVE_JS = """(ms) => new Promise(done => {
  const t0 = performance.now(), ys = new Set(), r = {drops: 0, hang: 0, rip: 0, lx: [1e9, -1e9], pool: 0};
  (function f() { const c = RND.cave(); r.drops = Math.max(r.drops, c.drops); r.hang = Math.max(r.hang, c.hang); r.rip = Math.max(r.rip, c.rip);
    r.pool = Math.max(r.pool, c.pool); ys.add(c.ys.toFixed(2)); r.lx = [Math.min(r.lx[0], c.lx), Math.max(r.lx[1], c.lx)];
    if (performance.now() - t0 > ms) { r.distinct = ys.size; return done(r); } requestAnimationFrame(f); })(); })"""


def check_cave(g):
    """Γ3γ: the sea cave repainted — the lantern is the one light (the lit region round it brighter and warmer than the far
    corners), the darkness rule, the stalagmite's shadow thrown away from the lantern (darker than the lit side, and than the
    same spot with the shadows off), the drips falling with ripples in the tide pool (all frozen, still visible, under reduced
    motion), the lantern's flame hidden while the stalagmite covers it, the stalagmite still occluding Aris, the story's
    hotspots in place; shots cave-1280/390."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate("() => { S.f.cave = 1; S.f.metN = 1; goto('cave', 606, 468); }")
    g.expect("idle")
    if g.scene() != "Η σπηλιά":
        raise TestFailure(f"cave: goto did not reach the cave ({g.scene()!r})")
    g.check_canvas()
    pg.wait_for_function("() => RND.ready()")
    hs = pg.evaluate("() => [...document.querySelectorAll('#hs [data-h]')].map(e => e.dataset.h).sort()")
    if hs != ["lef", "nikos", "out2"]:
        raise TestFailure(f"cave: hotspots {hs}")
    pose = "([x, y, f]) => { moving = false; hx = x; hy = y; face = f; place(); }"
    # 1. the lantern is the one light: round it brighter and warmer than the far corners; the darkness rule
    pg.evaluate(pose, [560, 474, 1])
    pg.wait_for_timeout(400)
    c = pg.evaluate("() => RND.cave()")
    lit_r = [round(c["lx"]) - 80, round(c["ly"]) - 120, 50, 40]
    lit, *corners = pg.evaluate(MEANS_JS, [lit_r, [0, 0, 80, 60], [720, 0, 80, 60], [0, 300, 60, 60]])
    if not (sum(lit) > max(sum(k) for k in corners) + 45 and lit[0] - lit[2] > max(k[0] - k[2] for k in corners) + 4):
        raise TestFailure(f"cave: the lantern's region {[round(v) for v in lit]} is not brighter/warmer than the far corners {[[round(v) for v in k] for k in corners]}")
    dk = pg.evaluate(DARK_JS)
    if dk["dark"] < .70:
        raise TestFailure(f"cave darkness rule: only {dk['dark']:.0%} of the frame is dark (L*<33)")
    # 2. the stalagmite throws its shadow away from the lantern (Aris on its sea side: the shadow falls to the left)
    pg.evaluate(pose, [760, 470, -1])
    pg.wait_for_timeout(300)
    sh = pg.evaluate("() => RND.cave().sh.pillar")
    if not sh or sh["a"] < .3 or sh["dx"] > -40 or sh["behind"]:
        raise TestFailure(f"cave: no shadow thrown left by the stalagmite from a lantern on its right {sh}")
    R_SH, R_LIT = [596, 410, 24, 16], [700, 418, 20, 14]
    on, lit_side = pg.evaluate(MEANS_JS, [R_SH, R_LIT])
    pg.evaluate("() => RND.cave({shadows: false})")
    pg.wait_for_timeout(150)
    off = pg.evaluate(MEANS_JS, [R_SH])[0]
    pg.evaluate("() => RND.cave({shadows: true})")
    if not (sum(on) < sum(off) - 20 and sum(on) < sum(lit_side) - 30):
        raise TestFailure(f"cave: shadow behind the stalagmite {[round(v) for v in on]} vs shadows off {[round(v) for v in off]} / lit side {[round(v) for v in lit_side]}")
    # 3. drips fall, glint and ripple in the pool; frozen (and still shown) under reduced motion
    pg.evaluate(pose, [606, 468, 1])
    live = pg.evaluate(CAVE_LIVE_JS, 3200)
    if live["drops"] < 1 or live["rip"] < 1 or live["hang"] < 1 or live["distinct"] < 20 or live["pool"] < .3:
        raise TestFailure(f"cave: drips/ripples/pool reflection missing {live}")
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(250)
    still = pg.evaluate(CAVE_LIVE_JS, 1200)
    pg.emulate_media(reduced_motion="no-preference")
    if still["distinct"] != 1 or still["lx"][1] - still["lx"][0] > 1e-6 or still["drops"] + still["hang"] < 1:
        raise TestFailure(f"cave: motion under reduced motion (or nothing left visible) {still}")
    # 4. the lantern's flame is hidden while the stalagmite covers it, shown once Aris stands in front of it
    pg.evaluate(pose, [666, 428, 1])
    pg.wait_for_timeout(200)
    cov_b = pg.evaluate("() => RND.cave().cov")
    pg.evaluate(pose, [666, 456, 1])
    pg.wait_for_timeout(200)
    cov_f = pg.evaluate("() => RND.cave().cov")
    if cov_b != "pillar" or cov_f:
        raise TestFailure(f"cave: lantern cover by the stalagmite behind {cov_b!r} / in front {cov_f!r}")
    # 5. the stalagmite still hides Aris's legs only when he stands behind it (pixels; the darkness switched off)
    g.check_occlusion("pillar", [656, 408, 22, 24], away=(250, 428), behind=(666, 428), front=(666, 456),
                      setup="() => { SC.cave.lantern = false; }", teardown="() => { SC.cave.lantern = true; }")
    print(f"  [cave] dark {dk['dark']:.0%}/{dk['mid']:.0%}/{dk['hi']:.0%} · lantern region {[round(v) for v in lit]} vs corners "
          f"{[sum(round(v) for v in k) for k in corners]} · pillar shadow a {sh['a']:.2f} len {sh['len']:.0f}: {sum(on):.0f} "
          f"(off {sum(off):.0f}, lit side {sum(lit_side):.0f}) · drips {live['drops']} hang {live['hang']} ripples {live['rip']} "
          f"distinct {live['distinct']} pool {live['pool']:.2f} (reduced: {still['distinct']} state, {still['drops']}+{still['hang']} shown) · cover {cov_b}")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.evaluate(pose, [560, 474, 1])
        for tag, (w, h) in SIZES.items():
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_timeout(400)
            pg.screenshot(path=str(SHOTS / f"cave-{w}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})


def run_cave(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "cave"
    t0 = time.time()
    result = {"label": label, "path": "cave", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_cave(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-cave.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


# --- Γ4α: Aris's rig ----------------------------------------------------------------
# Frames of RND.rig() for ms milliseconds (one sample per animation frame, with its time since the start).
RIG_SAMPLES_JS = """(ms) => new Promise(done => {
  const t0 = performance.now(), out = [];
  (function f() { const r = RND.rig(), now = performance.now(); r.t = now - t0; out.push(r);
    if (now - t0 < ms) requestAnimationFrame(f); else done(out); })();
})"""
# Turn Aris round and sample the visual facing every frame for ~300 ms.
RIG_TURN_JS = """(f) => new Promise(done => {
  face = f; place(); const t0 = performance.now(), out = [];
  (function g() { const now = performance.now(); out.push([now - t0, RND.rig().vf]);
    if (now - t0 < 300) requestAnimationFrame(g); else done(out); })();
})"""
# Pixels of a logical rect with the hero at (x, y) and with him far away: [with, without] as flat RGB arrays.
RIG_PX_JS = """([x, y, away, r]) => new Promise(done => {
  const grab = () => { const c = document.querySelector('#cv'), k = c.width / 800;
    return Array.from(c.getContext('2d').getImageData(Math.round(r[0] * k), Math.round(r[1] * k), Math.round(r[2] * k), Math.round(r[3] * k)).data); };
  moving = false; hx = away[0]; hy = away[1]; place();
  requestAnimationFrame(() => requestAnimationFrame(() => { const a = grab(); hx = x; hy = y; place();
    requestAnimationFrame(() => requestAnimationFrame(() => done([grab(), a]))); }));
})"""


def _lstar(r, g, b):
    lin = lambda v: (v / 255) / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4
    Y = .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b)
    return 116 * Y ** (1 / 3) - 16 if Y > .008856 else 903.3 * Y


def check_rig(g):
    """Γ4α: Aris as an articulated rig — the visual facing eases through a turn (an intermediate value within ~60 ms),
    the walk moves his limbs while idle feet stay planted (no skating; same under reduced motion), the run has a longer
    stride than the walk, his pixels are there and mostly dark (L* < 33), the scarf is a matte oxblood (not a bright red),
    the moon rims him, the lit beam / the window shaft / the lantern light him; the hero's draw cost; shots rig-1280/390
    and a 4x crop rig-zoom-1280."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate("() => { S.f.lit = 0; goto('tower', 400, 470); }")
    g.expect("idle")
    g.check_canvas()
    pg.wait_for_function("() => RND.ready()")
    pose = "([x, y, f]) => { moving = false; way = []; hx = x; hy = y; face = f; place(); }"
    pg.evaluate(pose, [400, 470, 1])
    pg.wait_for_timeout(500)
    # (a) the visual facing eases through the turn (engine.js keeps face = ±1)
    turn = pg.evaluate(RIG_TURN_JS, -1)
    mids = [t for t, v in turn if -0.95 < v < 0.95]
    if not mids or min(mids) > 60 or abs(turn[-1][1] + 1) > 1e-6:
        raise TestFailure(f"rig: the turn snaps or never ends {[(round(t), round(v, 2)) for t, v in turn[:12]]}")
    pg.evaluate("() => { face = 1; place(); }")
    pg.wait_for_timeout(300)
    # (b) idle: the feet stay planted while he breathes / shifts his weight; the gait phase does not move
    idle = pg.evaluate(RIG_SAMPLES_JS, 900)
    fx = [f[0] for r in idle for f in r["feet"]]
    skate = max(abs(a[0] - b[0]) + abs(a[1] - b[1]) for r in idle for a, b in zip(r["feet"], idle[0]["feet"]))
    if skate > .6 or len({round(r["ph"], 6) for r in idle}) != 1 or max(r["amp"] for r in idle) > .01:
        raise TestFailure(f"rig: idle feet move (skate {skate:.2f}px) or the gait runs while standing")
    # walk: limbs swing, the phase advances with distance; then the run's stride is longer
    def stride(run):
        pg.evaluate(pose, [120, 470, 1])
        pg.wait_for_timeout(250)
        pg.evaluate("(run) => { walkTo(700, 470, null); if (run) running = true; }", run)
        smp = pg.evaluate(RIG_SAMPLES_JS, 1000 if not run else 700)
        smp = [r for r in smp if r["amp"] > .9]
        if len(smp) < 8:
            raise TestFailure(f"rig: too few gait frames ({len(smp)}) while {'running' if run else 'walking'}")
        sc = pg.evaluate("() => RND.heroScale()")
        sep = [abs(r["feet"][0][0] - r["feet"][1][0]) / sc for r in smp]
        knee = [r["knees"][0][0] - r["feet"][0][0] for r in smp]
        pg.evaluate("() => { moving = false; running = false; way = []; place(); }")
        return max(sep), max(knee) - min(knee), len({round(r["ph"], 3) for r in smp}), smp
    w_sep, w_knee, w_ph, w = stride(False)
    if w_sep < 25 or w_knee < 4 or w_ph < 6:
        raise TestFailure(f"rig: the walk barely moves the legs (stride {w_sep:.1f}, knee travel {w_knee:.1f}, phases {w_ph})")
    if max(r["hemX"] for r in w) > -0.5:
        raise TestFailure("rig: the coat's hem does not trail the walk")
    r_sep, r_knee, _, run = stride(True)
    if r_sep < w_sep * 1.12 or max(r["run"] for r in run) < .5:
        raise TestFailure(f"rig: the run's stride {r_sep:.1f} is not longer than the walk's {w_sep:.1f}")
    # (d) his pixels are there and mostly dark; (e) the scarf is matte oxblood
    pg.evaluate(pose, [400, 470, 1])
    pg.wait_for_timeout(600)
    rig = pg.evaluate("() => RND.rig()")
    sc = pg.evaluate("() => RND.heroScale()")
    R = [round(400 - 26 * sc), round(470 - 134 * sc), round(52 * sc), round(136 * sc)]
    on, off = pg.evaluate(RIG_PX_JS, [400, 470, [700, 470], R])
    hero = [(on[i], on[i + 1], on[i + 2]) for i in range(0, len(on), 4) if abs(on[i] - off[i]) + abs(on[i + 1] - off[i + 1]) + abs(on[i + 2] - off[i + 2]) > 24]
    dark = sum(1 for p in hero if _lstar(*p) < 33) / max(1, len(hero))
    if len(hero) < 400 or dark < .75:
        raise TestFailure(f"rig: hero pixels {len(hero)}, dark share {dark:.0%} (want >= 75% at L* < 33)")
    nx, ny = rig["neck"]
    sp = pg.evaluate(RIG_PX_JS, [400, 470, [700, 470], [round(nx - 8), round(ny - 4), 16, 26]])[0]
    reds = [(sp[i], sp[i + 1], sp[i + 2]) for i in range(0, len(sp), 4) if sp[i] > 30 and sp[i] > 1.6 * sp[i + 1] and sp[i] > 1.6 * sp[i + 2]]
    if len(reds) < 20:
        raise TestFailure(f"rig: the scarf is missing ({len(reds)} red pixels at the neck)")
    mr, mg, mb = (sum(p[i] for p in reds) / len(reds) for i in range(3))
    light = (max(mr, mg, mb) + min(mr, mg, mb)) / 510
    if mr > 120 or light > .3:
        raise TestFailure(f"rig: the scarf is too bright {[round(mr), round(mg), round(mb)]} (lightness {light:.2f})")
    if rig["lit"]["moon"] <= 0:
        raise TestFailure("rig: no moon rim on the cape")
    # reduced motion: no breathing / glance, feet planted, still drawn
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(300)
    rm = pg.evaluate(RIG_SAMPLES_JS, 600)
    pg.emulate_media(reduced_motion="no-preference")
    if len({(round(r["head"][0], 4), round(r["head"][1], 4)) for r in rm}) != 1 or any(r["glance"] > 0 for r in rm[3:]):
        raise TestFailure(f"rig: the idle still moves under reduced motion {[(round(r['head'][0], 3), round(r['head'][1], 3), round(r['glance'], 2), round(r['amp'], 4)) for r in rm[:8]]}")
    # (f) the lit beam lights him as it sweeps over (harbour), and only while lit
    pg.evaluate("() => { S.f.lit = 0; goto('harbor', 420, 450); }")
    g.expect("idle")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate(pose, [420, 450, 1])
    dark_b = max(r["lit"]["beam"] for r in pg.evaluate(RIG_SAMPLES_JS, 600))
    pg.evaluate("() => { S.f.lit = 1; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate(pose, [420, 450, 1])
    pg.wait_for_function("() => RND.rig().lit.beam > .2", timeout=STEP_TIMEOUT)
    lit_b = pg.evaluate("() => RND.rig().lit.beam")
    if dark_b != 0:
        raise TestFailure(f"rig: lit by the beam while the lamp is dark ({dark_b})")
    # inside: standing in the window's moon shaft; the cave: the lantern in his hand, its flame where the light is
    pg.evaluate("() => { S.f.lit = 0; goto('inside', 430, 462); }")
    g.expect("idle")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate(pose, [430, 462, 1])
    pg.wait_for_timeout(300)
    shaft = pg.evaluate("() => RND.rig().lit.shaft")
    pg.evaluate(pose, [120, 462, 1])
    pg.wait_for_timeout(200)
    shaft_out = pg.evaluate("() => RND.rig().lit.shaft")
    if shaft <= 0 or shaft_out != 0:
        raise TestFailure(f"rig: the window's shaft on him in {shaft} / out {shaft_out}")
    pg.evaluate("() => { S.f.cave = 1; S.f.metN = 1; goto('cave', 560, 474); }")
    g.expect("idle")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate(pose, [560, 474, 1])
    pg.wait_for_timeout(300)
    cr, cv = pg.evaluate("() => [RND.rig(), RND.cave()]")
    if cr["lit"]["lamp"] != 1 or abs(cr["lantern"][0] - cv["lx"]) > .01 or not (cr["hand"][0] > 560 and cr["lantern"][1] > cr["hand"][1]):
        raise TestFailure(f"rig: lantern not in his near hand {cr['hand']} / flame {cr['lantern']} / cave light {[cv['lx'], cv['ly']]}")
    # the hero's draw cost (headless, software)
    pg.evaluate("() => RND.rigCost()")
    pg.wait_for_timeout(1000)
    cost = pg.evaluate("() => RND.rigCost()")
    if cost > 3:
        raise TestFailure(f"rig: the hero costs {cost:.2f} ms per frame")
    print(f"  [rig] turn: first mid value at {min(mids):.0f} ms · idle skate {skate:.2f}px · stride walk {w_sep:.1f} / run {r_sep:.1f} "
          f"(knee travel {w_knee:.1f}) · hem lag {min(r['hemX'] for r in w):.1f} · pixels {len(hero)}, dark {dark:.0%} · scarf "
          f"{[round(mr), round(mg), round(mb)]} L {light:.2f} · moon {rig['lit']['moon']:.2f} · beam lit {lit_b:.2f} (dark {dark_b}) · "
          f"shaft {shaft:.2f} · lantern {[round(v) for v in cr['lantern']]} · cost {cost:.2f} ms")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.evaluate("() => { S.f.lit = 0; goto('tower', 400, 470); }")
        g.expect("idle")
        pg.wait_for_function("() => RND.ready()")
        pg.evaluate(pose, [400, 470, 1])
        for tag, (w_, h_) in SIZES.items():
            pg.set_viewport_size({"width": w_, "height": h_})
            pg.wait_for_timeout(400)
            pg.screenshot(path=str(SHOTS / f"rig-{w_}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
        # a crisp 4x crop round Aris: a 2x-DPR page (the renderer's maximum), upscaled 2x more if Pillow is around
        ctx2 = pg.context.browser.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=2)
        p2 = ctx2.new_page()
        p2.route("**/*", g._route)
        p2.on("pageerror", lambda e: g.errors.append(f"pageerror (zoom): {e}"))
        p2.goto(pg.url)
        p2.wait_for_selector("#start.show")
        p2.click("#bNew")
        p2.wait_for_selector("#start", state="hidden")
        p2.evaluate("() => { S.f.lit = 0; goto('tower', 400, 470); }")
        p2.wait_for_function("() => RND.ready()")
        p2.evaluate(pose, [400, 470, 1])
        p2.wait_for_timeout(700)
        X, Y, k = p2.evaluate("() => { const r = document.querySelector('#cv').getBoundingClientRect(); return [r.x, r.y, r.width / 800]; }")
        path = SHOTS / "rig-zoom-1280.png"
        p2.screenshot(path=str(path), clip={"x": X + 340 * k, "y": Y + 320 * k, "width": 120 * k, "height": 160 * k})
        ctx2.close()
        try:
            from PIL import Image
            im = Image.open(path)
            im.resize((480, 640), Image.LANCZOS).save(path)
        except Exception:  # noqa: BLE001
            pass


def run_rig(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "rig"
    t0 = time.time()
    result = {"label": label, "path": "rig", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_rig(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-rig.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


# --- Γ4β: the islanders' rigs and the dialogue portraits ------------------------------------
# Pixels of a logical rect with one NPC drawn and left out: how many differ strongly.
NPC_PX_JS = """([id, r]) => new Promise(done => {
  const c = document.querySelector('#cv'), k = c.width / 800;
  const grab = () => c.getContext('2d').getImageData(Math.round(r[0] * k), Math.round(r[1] * k), Math.round(r[2] * k), Math.round(r[3] * k)).data;
  RND.npcs({hide: null});
  requestAnimationFrame(() => requestAnimationFrame(() => { const a = grab(); RND.npcs({hide: id});
    requestAnimationFrame(() => requestAnimationFrame(() => { const b = grab(); RND.npcs({hide: null});
      let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) n++;
      done(n); })); }));
})"""
# The rig canvas checksums / pose signatures of every NPC over ms milliseconds: distinct values per NPC.
NPC_SIG_JS = """(ms) => new Promise(done => {
  RND.npcs({probe: true}); const t0 = performance.now(), sig = {}, pose = {};
  const f = () => { const o = RND.npcs(); for (const id in o) { (sig[id] = sig[id] || new Set()).add(o[id].sig); (pose[id] = pose[id] || new Set()).add(o[id].pose); }
    if (performance.now() - t0 < ms) requestAnimationFrame(f);
    else { RND.npcs({probe: false}); const out = {}; for (const id in sig) out[id] = [sig[id].size, pose[id].size]; done(out); } };
  requestAnimationFrame(() => requestAnimationFrame(f));   // the first frame after probe: checksums are fresh
})"""


def check_npc(g):
    """Γ4β: Kyra-Maria, Nikos and Lefteris as live rigs — each draws pixels in its scene, its idle animation is alive
    (the rig canvas changes over ~2 s) and still under reduced motion; Nikos in the cave stays far darker than the lantern
    (never a second light) and darker still with the lantern behind him; the lit beam touches Maria; cost per figure;
    portraits: the right speaker class for Μαρία / Νίκος / ΑΡΓΟΣ, none for the narrator, small at 390 px.
    Shots npc-harbor/-cave-1280/390, portrait-<who>.png."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pose = "([x, y, f]) => { moving = false; way = []; hx = x; hy = y; face = f; place(); }"
    # 1. the harbour: Maria
    pg.evaluate("() => { S.f.lit = 0; goto('harbor', 620, 456); }")
    g.expect("idle")
    g.check_canvas()
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate(pose, [620, 456, -1])
    pg.wait_for_timeout(400)
    n_m = pg.evaluate(NPC_PX_JS, ["maria", [185, 314, 60, 112]])
    if n_m < 600:
        raise TestFailure(f"npc: Maria draws too few pixels ({n_m})")
    live = pg.evaluate(NPC_SIG_JS, 2200)
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(300)
    still = pg.evaluate(NPC_SIG_JS, 1200)
    pg.emulate_media(reduced_motion="no-preference")
    if live["maria"][0] < 4 or still["maria"] != [1, 1]:
        raise TestFailure(f"npc: Maria's idle {live['maria']} / reduced motion {still['maria']}")
    # she turns her head to Aris when he comes near
    yaw_far = float(pg.evaluate("() => RND.npcs().maria.pose").split(",")[0])
    pg.evaluate(pose, [262, 440, -1])
    pg.wait_for_timeout(1200)
    yaw_near = float(pg.evaluate("() => RND.npcs().maria.pose").split(",")[0])
    if not yaw_near > yaw_far + .5:
        raise TestFailure(f"npc: Maria does not turn to Aris (yaw {yaw_far:.2f} -> {yaw_near:.2f})")
    if pg.evaluate("() => RND.npcs().maria.lit.moon") <= 0:
        raise TestFailure("npc: no moon rim on Maria")
    # the lit beam touches her as it sweeps past (Reviewer Γ2α note 4)
    pg.evaluate("() => { S.f.lit = 1; render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate(pose, [620, 456, -1])
    pg.wait_for_function("() => RND.npcs().maria && RND.npcs().maria.lit.beam > .2", timeout=STEP_TIMEOUT)
    pg.evaluate("() => RND.npcCost()")
    pg.wait_for_timeout(1000)
    cost_m = pg.evaluate("() => RND.npcCost()")["maria"]
    # portraits: Maria's line, then the narrator's (none)
    pg.evaluate("() => { S.f.lit = 0; render(); mariaTalk(); }")
    pg.wait_for_selector("#pt.on.p-maria", timeout=STEP_TIMEOUT)
    xm = pg.evaluate("() => document.querySelector('#pt').dataset.x")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.locator("#pt").screenshot(path=str(SHOTS / "portrait-maria.png"))
        for tag, (w_, h_) in SIZES.items():
            pg.set_viewport_size({"width": w_, "height": h_})
            pg.wait_for_timeout(400)
            pg.screenshot(path=str(SHOTS / f"npc-harbor-{w_}.png"))
            if w_ == 390:
                bw = pg.evaluate("() => document.querySelector('#pt').getBoundingClientRect().width")
                if bw > 56:
                    raise TestFailure(f"npc: the portrait is {bw}px wide at 390")
        pg.set_viewport_size({"width": 1280, "height": 800})
    pg.evaluate("() => say([['', 'Σιωπή. Μόνο το κύμα.']])")
    pg.wait_for_timeout(100)
    if pg.evaluate("() => document.querySelector('#pt').classList.contains('on')"):
        raise TestFailure("npc: a portrait on a narrator line")
    for who, line, cls in (("ΑΡΓΟΣ", "Εντοπίστηκε απειλή για τη βαθμολογία. Εκκαθάριση αρχείων.", "argos"),
                           ("Η συνείδησή σου", "Πονάει, ε; Καλά κάνει.", "self"),
                           ("Μάρκος Αλεξίου", "Ήξερα ότι είσαι λογικός άνθρωπος.", "marcos"),
                           ("Λευτέρης", "Ο σάκος μου! Τα λεφτά της Δανάης... είναι όλα εδώ.", "lef"),
                           ("Άρης", "Όχι. Όχι, όχι, όχι...", "aris")):
        pg.evaluate("([w, t]) => say([[w, t]])", [who, line])
        pg.wait_for_selector(f"#pt.on.p-{cls}", timeout=STEP_TIMEOUT)
        if pg.evaluate("() => /<svg/.test(document.querySelector('#pt').innerHTML)") is not True:
            raise TestFailure(f"npc: empty portrait for {who}")
        if g.shots_on:
            pg.locator("#pt").screenshot(path=str(SHOTS / f"portrait-{cls}.png"))
    pg.evaluate("() => { next = null; busy = false; idle(); }")
    if pg.evaluate("() => document.querySelector('#pt').classList.contains('on')"):
        raise TestFailure("npc: the portrait stays on the idle box")
    # 2. the cave: Nikos and Lefteris
    pg.evaluate("() => { S.f.cave = 1; S.f.metN = 1; goto('cave', 606, 468); }")
    g.expect("idle")
    g.check_canvas()
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate(pose, [606, 468, 1])
    pg.wait_for_timeout(400)
    n_l = pg.evaluate(NPC_PX_JS, ["lefteris", [414, 426, 172, 40]])
    pg.evaluate(pose, [358, 462, -1])   # Nikos is a near-invisible silhouette far from the lantern: count him in its light
    pg.wait_for_timeout(300)
    n_n = pg.evaluate(NPC_PX_JS, ["nikos", [272, 366, 56, 84]])
    pg.evaluate(pose, [606, 468, 1])
    pg.wait_for_timeout(300)
    if n_n < 150 or n_l < 300:
        raise TestFailure(f"npc: cave figures draw too few pixels (Nikos {n_n}, Lefteris {n_l})")
    live_c = pg.evaluate(NPC_SIG_JS, 2200)
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(300)
    still_c = pg.evaluate(NPC_SIG_JS, 1200)
    ab = pg.evaluate(PIXELS_JS, [606, 468, [272, 366, 314, 100]])
    pg.wait_for_timeout(500)
    ab2 = pg.evaluate(PIXELS_JS, [606, 468, [272, 366, 314, 100]])
    pg.emulate_media(reduced_motion="no-preference")
    if live_c["nikos"][0] < 4 or live_c["lefteris"][0] < 3 or still_c["nikos"] != [1, 1] or still_c["lefteris"] != [1, 1] or ab != ab2:
        raise TestFailure(f"npc: cave idle {live_c} / reduced motion {still_c} / frame still {ab == ab2}")
    # Nikos far from the lantern is a faint silhouette, never a second light (Reviewer Γ3γ note 2)
    c = pg.evaluate("() => RND.cave()")
    nk, ln = pg.evaluate(MEANS_JS, [[288, 392, 24, 40], [round(c["lx"]) - 12, round(c["ly"]) - 18, 24, 36]])
    if not sum(nk) < .35 * sum(ln):
        raise TestFailure(f"npc: Nikos {[round(v) for v in nk]} too bright against the lantern {[round(v) for v in ln]}")
    # the lantern behind him: we see his unlit side (Reviewer Γ3γ note 3)
    pg.evaluate(pose, [360, 462, -1])
    pg.wait_for_timeout(300)
    front = pg.evaluate(MEANS_JS, [[290, 398, 20, 30]])[0]
    pg.evaluate(pose, [330, 430, -1])
    pg.wait_for_timeout(300)
    back = pg.evaluate(MEANS_JS, [[290, 398, 20, 30]])[0]
    if not sum(back) < sum(front) - 15:
        raise TestFailure(f"npc: Nikos is not darker with the lantern behind him ({[round(v) for v in back]} vs front {[round(v) for v in front]})")
    sh = pg.evaluate("() => RND.cave().sh.nikos")
    if not sh:
        raise TestFailure("npc: Nikos throws no shadow")
    pg.evaluate("() => RND.npcCost()")
    pg.wait_for_timeout(1000)
    cost_c = pg.evaluate("() => RND.npcCost()")
    worst = max(cost_m, cost_c["nikos"], cost_c["lefteris"])
    if worst > 2.5:
        raise TestFailure(f"npc: a figure costs {worst:.2f} ms per frame")
    # Nikos's portrait on his own line; Lefteris lifts his head when he speaks
    pg.evaluate(pose, [358, 462, -1])
    pg.evaluate("() => nikosTalk()")
    pg.wait_for_selector("#pt.on.p-nikos", timeout=STEP_TIMEOUT)
    xn = pg.evaluate("() => document.querySelector('#pt').dataset.x")
    if g.shots_on:
        pg.locator("#pt").screenshot(path=str(SHOTS / "portrait-nikos.png"))
        for tag, (w_, h_) in SIZES.items():
            pg.set_viewport_size({"width": w_, "height": h_})
            pg.wait_for_timeout(400)
            pg.screenshot(path=str(SHOTS / f"npc-cave-{w_}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
    pg.evaluate("() => { next = null; busy = false; idle(); say([['Λευτέρης', 'Ο σάκος μου... τα λεφτά της Δανάης... πού είναι ο σάκος μου;']]); }")
    pg.wait_for_timeout(1500)
    up = float(pg.evaluate("() => RND.npcs().lefteris.pose").split(",")[7])
    if up < .7:
        raise TestFailure(f"npc: Lefteris does not lift his head while he speaks ({up:.2f})")
    pg.evaluate("() => { next = null; busy = false; idle(); }")
    print(f"  [npc] maria px {n_m}, idle {live['maria']} (reduced {still['maria']}), yaw {yaw_far:.2f}->{yaw_near:.2f}, beam touched, "
          f"portrait {xm} · nikos px {n_n} idle {live_c['nikos']} · lefteris px {n_l} idle {live_c['lefteris']} (reduced {still_c}) · "
          f"nikos {sum(nk):.0f} vs lantern {sum(ln):.0f}, back {sum(back):.0f} < front {sum(front):.0f} · portrait {xn} · lefteris up {up:.2f} · "
          f"cost maria {cost_m:.2f} nikos {cost_c['nikos']:.2f} lefteris {cost_c['lefteris']:.2f} ms")


def run_npc(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "npc"
    t0 = time.time()
    result = {"label": label, "path": "npc", "ok": False, "ending": None, "errors": g.errors}
    try:
        check_npc(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-npc.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result



# --- Γ5α1: the WebGL post stage (js/gl.js) ---------------------------------------
def check_gl(g):
    """Γ5α1: with WebGL (headless Chromium: SwiftShader/llvmpipe) the post stage is live — #stage.gl, data-gl=high,
    a #gl canvas over #cv (under #sv) whose output is not black in the harbour, while #cv keeps its own 2D frame;
    the «Εφέ» button cycles high → low → off → high (stored); the cave lantern's flame glow is hidden by Nikos
    standing in front of Aris (Γ4β note 3). Shots gl-harbor-1280/390, gl-cave-1280."""
    pg = g.page
    # Γ5α2: the governor is held for this check (SwiftShader can step it down within ~3 s, which would race the button
    # test below); it still runs in the 390 part here and in every story path (their GLX.quality/auto are printed)
    pg.evaluate("() => GLX.debug({gov: false})")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    g.check_canvas()
    pg.wait_for_selector("#stage.gl", timeout=STEP_TIMEOUT)
    st = pg.evaluate("""() => { const s = document.getElementById('stage'), gl = document.getElementById('gl'), cv = document.getElementById('cv');
      return {gl: s.dataset.gl, canvas: !!gl, after: !!gl && gl.previousElementSibling === cv, shown: !!gl && getComputedStyle(gl).display !== 'none',
              size: gl ? [gl.width, gl.height, cv.width, cv.height] : null, btn: document.getElementById('bFx').textContent,
              hidden: document.getElementById('bFx').hidden, on: GLX.on, q: GLX.quality}; }""")
    if not (st["canvas"] and st["after"] and st["shown"] and st["gl"] == "high" and st["on"] and st["q"] == "high"):
        raise TestFailure(f"gl: post stage not live ({st})")
    if st["size"][:2] != st["size"][2:]:
        raise TestFailure(f"gl: #gl not sized like #cv ({st['size']})")
    if st["hidden"] or st["btn"] != "Εφέ: υψηλά":
        raise TestFailure(f"gl: effects button wrong ({st})")
    pg.evaluate("() => { S.f.lit = 1; moving = false; hx = 420; hy = 450; place(); }")
    pg.wait_for_timeout(900)
    smp = pg.evaluate("() => GLX.sample()")
    info = g.check_canvas()  # #cv still holds the 2D frame
    if not smp or smp["mean"] < 8 or smp["lit"] < .05 or smp["max"] < 120:
        raise TestFailure(f"gl: GL output black or flat in the harbour ({smp})")
    print(f"    gl: webgl{'2' if smp['gl2'] else '1'} {smp['w']}x{smp['h']} mean {smp['mean']:.1f} lit {smp['lit']:.2f} max {smp['max']:.0f}; #cv colours {info['colours']}")
    SHOTS.mkdir(exist_ok=True)
    pg.screenshot(path=str(SHOTS / "gl-harbor-1280.png"))
    # the button cycles and the choice is stored
    seen = []
    for want_q, want_txt in (("low", "Εφέ: χαμηλά"), ("off", "Εφέ: όχι"), ("high", "Εφέ: υψηλά")):
        pg.click("#bFx")
        pg.wait_for_timeout(150)
        r = pg.evaluate("""() => ({q: GLX.quality, gl: document.getElementById('stage').dataset.gl, cls: document.getElementById('stage').classList.contains('gl'),
                                   txt: document.getElementById('bFx').textContent, ls: (() => { try { return localStorage.getItem('faros.fx'); } catch (e) { return null; } })()})""")
        seen.append(r)
        if r["q"] != want_q or r["txt"] != want_txt or r["ls"] != want_q or r["cls"] != (want_q != "off") or r["gl"] != want_q:
            raise TestFailure(f"gl: effects button step {want_q} wrong ({r})")
    # Γ4β note 3: the flame's glow follows the depth order (Nikos in front of Aris hides it)
    pg.evaluate("() => { S.f.cave = 1; S.f.metN = 1; goto('cave', 606, 468); }")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate("() => { moving = false; hx = 318; hy = 436; place(); }")
    pg.wait_for_timeout(700)
    cv = pg.evaluate("() => { const c = RND.cave(); return {ncov: c.ncov, order: RND.order(436)}; }")
    if not cv["ncov"] or cv["ncov"] < .4 or cv["order"].index("hero") > cv["order"].index("nikos"):
        raise TestFailure(f"gl: lantern glow not hidden by Nikos in front of Aris ({cv})")
    pg.evaluate("() => { moving = false; hx = 606; hy = 468; place(); }")
    pg.wait_for_timeout(700)
    c2 = pg.evaluate("() => RND.cave().ncov")
    if c2:
        raise TestFailure(f"gl: lantern glow hidden with nobody in front ({c2})")
    smp = pg.evaluate("() => GLX.sample()")
    if not smp or smp["mean"] < 2:
        raise TestFailure(f"gl: GL output black in the cave ({smp})")
    pg.screenshot(path=str(SHOTS / "gl-cave-1280.png"))
    # phone
    p2 = g.ctx.browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    try:
        q = p2.new_page()
        q.route("**/*", g._route)
        q.on("console", g._console)
        q.on("pageerror", lambda e: g.errors.append(f"pageerror (390): {e}"))
        q.goto(pg.url)
        q.wait_for_selector("#start.show")
        q.locator("#bNew").tap()
        q.wait_for_selector("#start", state="hidden")
        q.evaluate("() => { busy = false; S.f.lit = 1; goto('harbor', 420, 450); }")
        q.wait_for_selector("#stage.gl")
        q.wait_for_timeout(900)
        r = q.evaluate("() => ({s: GLX.sample(), sw: document.documentElement.scrollWidth, vw: innerWidth, tops: [...document.querySelectorAll('.top .tb')].filter(b => !b.hidden && b.offsetParent).map(b => Math.round(b.getBoundingClientRect().top))})")
        if not r["s"] or r["s"]["mean"] < 8 or r["sw"] > r["vw"]:
            raise TestFailure(f"gl (390): GL output or layout wrong ({r})")
        if len(set(r["tops"][1:])) != 1:
            raise TestFailure(f"gl (390): the top-bar buttons wrap to a third row ({r['tops']})")
        q.screenshot(path=str(SHOTS / "gl-harbor-390.png"))
        q.wait_for_timeout(5000)
        a2 = q.evaluate("() => ({q: GLX.quality, auto: GLX.auto, gl: document.getElementById('stage').dataset.gl})")
        print(f"    gl (390): mean {r['s']['mean']:.1f} at {r['s']['w']}x{r['s']['h']}; after 5 s quality {a2['q']} (governor: {a2['auto'] or '-'})")
    finally:
        p2.close()


def check_nogl(g):
    """Γ5α1 fallback: ?gl=0 is pure Canvas 2D — no #stage.gl, no #gl canvas, the «Εφέ» button hidden, the game runs."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    g.check_canvas()
    pg.wait_for_timeout(600)
    r = pg.evaluate("() => ({cls: document.getElementById('stage').classList.contains('gl'), gl: document.getElementById('stage').dataset.gl, canvas: !!document.getElementById('gl'), btn: document.getElementById('bFx').hidden, on: GLX.on, q: GLX.quality, smp: GLX.sample()})")
    if r["cls"] or r["canvas"] or not r["btn"] or r["on"] or r["q"] != "off" or r["smp"] is not None or r["gl"] != "off":
        raise TestFailure(f"nogl: ?gl=0 is not pure Canvas 2D ({r})")
    # Γ5 (Reviewer Γ5): the lit cape in pure 2D leaves the #cv save()/restore() stack balanced every frame (the lamp flare)
    pg.evaluate("() => { busy = false; S.f.lit = 1; goto('tower', 300, 446); }")
    pg.wait_for_function("() => RND.ready()")
    sd = check_save_depth(pg, "nogl (lit cape)", 2400)
    pg.evaluate("() => { S.f.lit = 0; }")
    print(f"    nogl: #cv save/restore balanced on the lit cape (max depth inside a frame {sd['max']})")
    pg.evaluate("() => { S.f.cave = 1; S.f.metN = 1; goto('cave', 606, 468); }")
    pg.wait_for_function("() => RND.ready()")
    g.check_canvas()
    # Γ5α2: the light / glitch hooks are harmless without WebGL (no class, no CSS glitch, no errors)
    r2 = pg.evaluate("() => { GLX.cue('ΑΡΓΟΣ', 'purge'); GLX.light({beam: [.5, .5, .2, 1]}); return {cu: document.getElementById('cu').classList.contains('glx'), on: GLX.on, smp: GLX.sample(), cmp: GLX.compare({rays: false})}; }")
    if r2["cu"] or r2["on"] or r2["smp"] is not None or r2["cmp"] is not None:
        raise TestFailure(f"nogl: Γ5α2 hooks act without WebGL ({r2})")


# --- Γ5α2: light from the sources, god-rays, mist, relief, glitch (js/gl.js + RND light data) --------------
def check_light(g):
    """Γ5α2: RND hands the WebGL stage its real light sources every frame — in the lit cape the beam (lamp origin with its
    parallax shift, swinging length, strength) and the moon are non-zero, the lamp origin matches sc.lamp, and the GL output
    differs measurably with the god-rays / the beam's mist cone forced off (GLX.compare); in the harbour the beam origin
    follows the far layer's parallax; in the cave the lantern uniform tracks RND's lantern (lx, ly) as Aris moves; an ΑΡΓΟΣ
    line pulses GLX.glitch() > 0 which decays back to 0; the judgement («Η συνείδησή σου») warps steadily and lets go after;
    nothing glitches under reduced motion; «low» uploads a ≤800×500 copy of #cv. Shots light-tower/harbor/cave-1280,
    light-tower/cave-390, glitch-1280."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.wait_for_selector("#stage.gl", timeout=STEP_TIMEOUT)
    pg.evaluate("() => { GLX.debug({gov: false}); GLX.set('high'); }")
    SHOTS.mkdir(exist_ok=True)
    # 1. the cape, lit: beam + moon uniforms, and the rays / mist cone change the picture
    pg.evaluate("() => { busy = false; S.f.lit = 1; goto('tower', 300, 446); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(900)
    best = None
    for _ in range(30):
        st = pg.evaluate("() => GLX.state()")
        if st["beam"][3] > 0 and st["beamB"][1] > .55 and abs(st["beam"][2]) > .3:
            best = st
            break
        pg.wait_for_timeout(250)
    if not best:
        raise TestFailure(f"light: no lit, facing beam seen in the cape within 7.5 s ({st})")
    lamp = pg.evaluate("() => SC.tower.lamp")
    if abs(best["beam"][0] * 800 - lamp["x"]) > 1.5 or abs((1 - best["beam"][1]) * 500 - lamp["y"]) > 1.5:
        raise TestFailure(f"light: beam origin {best['beam'][:2]} is not the lamp ({lamp['x']},{lamp['y']})")
    if best["moon"][2] <= 0 or best["beamB"][0] <= 0:
        raise TestFailure(f"light: moon / beam width uniforms zero in the lit cape ({best})")
    rays = pg.evaluate("() => GLX.compare({rays: false})")
    cone = pg.evaluate("() => GLX.compare({cone: false, mist: false})")
    if not rays or rays["mean"] < .3 or rays["changed"] < .03:
        raise TestFailure(f"light: god-rays make no measurable difference ({rays})")
    if not cone or cone["mean"] < .3 or cone["changed"] < .03:
        raise TestFailure(f"light: the beam's mist makes no measurable difference ({cone})")
    smp = pg.evaluate("() => GLX.sample()")
    if smp["dark"] < .7:
        raise TestFailure(f"light: the lit cape is washed out by the GL light ({smp})")
    pg.screenshot(path=str(SHOTS / "light-tower-1280.png"))
    # pointing away: the tower's half-width is passed (no mist over the tower)
    away = None
    for _ in range(40):
        st = pg.evaluate("() => GLX.state()")
        if st["beam"][3] > 0 and st["beamB"][1] < -.3:
            away = st
            break
        pg.wait_for_timeout(200)
    if not away or away["beamB"][2] <= 0:
        raise TestFailure(f"light: beam pointing away without the tower cut-off ({away or st})")
    print(f"    light: cape beam x {best['beam'][0]:.3f} len {best['beam'][2]:+.3f} face {best['beamB'][1]:+.2f} moon {best['moon'][2]:.2f}"
          f" · rays Δ {rays['mean']:.2f} ({rays['changed']:.0%}) · mist Δ {cone['mean']:.2f} ({cone['changed']:.0%}) · dark {smp['dark']:.0%}"
          f" · away tower {away['beamB'][2] * 800:.0f}px")
    # 2. the harbour: the far lighthouse rides on the parallax layer — so does the beam's origin
    pg.evaluate("() => { busy = false; S.f.lit = 1; goto('harbor', 700, 450); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(900)
    h = pg.evaluate("() => ({st: GLX.state(), par: RND.par(), lamp: SC.harbor.lamp})")
    want = h["lamp"]["x"] + (h["par"].get(h["lamp"]["par"]) or 0)
    if h["st"]["beam"][3] <= 0 or abs(h["st"]["beam"][0] * 800 - want) > 1.5:
        raise TestFailure(f"light: harbour beam origin ignores parallax ({h})")
    pg.screenshot(path=str(SHOTS / "light-harbor-1280.png"))
    pg.evaluate("() => { S.f.lit = 0; }")
    pg.wait_for_timeout(400)
    if pg.evaluate("() => GLX.state().beam[3]") != 0:
        raise TestFailure("light: beam uniform not zero while the lighthouse is dark")
    # 3. the cave: the lantern uniform tracks RND's lantern
    pg.evaluate("() => { S.f.cave = 1; S.f.metN = 1; goto('cave', 520, 440); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(800)
    seen = []
    for x, y in ((520, 440), (660, 470), (380, 466)):
        pg.evaluate(f"() => {{ moving = false; hx = {x}; hy = {y}; place(); }}")
        pg.wait_for_timeout(500)
        r = pg.evaluate("() => ({st: GLX.state(), cv: RND.cave()})")
        ln = r["st"]["lantern"]
        dx, dy = ln[0] * 800 - r["cv"]["lx"], (1 - ln[1]) * 500 - r["cv"]["ly"]
        if ln[2] <= 0 or abs(dx) > 14 or abs(dy) > 14:
            raise TestFailure(f"light: lantern uniform {ln} does not track RND's lantern ({r['cv']['lx']:.0f},{r['cv']['ly']:.0f})")
        if r["st"]["beam"][3] or r["st"]["moon"][2] > .5:
            raise TestFailure(f"light: stray light uniforms in the cave ({r['st']})")
        seen.append(round(ln[0] * 800))
    if max(seen) - min(seen) < 100:
        raise TestFailure(f"light: lantern uniform did not move with Aris ({seen})")
    pg.evaluate("() => { moving = false; hx = 520; hy = 440; place(); }")
    pg.wait_for_timeout(600)
    rel = pg.evaluate("() => GLX.compare({relief: false})")
    csm = pg.evaluate("() => GLX.sample()")
    if not rel or rel["mean"] < .1:
        raise TestFailure(f"light: the lantern's relief makes no difference on the stone ({rel})")
    if csm["dark"] < .85:
        raise TestFailure(f"light: the cave is not dark enough with the GL light ({csm})")
    print(f"    light: cave lantern x {seen} · relief Δ {rel['mean']:.2f} ({rel['changed']:.0%}) · dark {csm['dark']:.0%}")
    pg.screenshot(path=str(SHOTS / "light-cave-1280.png"))
    # 4. the glitch: an ΑΡΓΟΣ line pulses it, it decays to 0; the judgement warps steadily, then lets go
    pg.evaluate("() => { goto('inside', 300, 440); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(500)
    if pg.evaluate("() => GLX.glitch()") != 0:
        raise TestFailure("light: glitch not at rest before ΑΡΓΟΣ speaks")
    pg.evaluate("() => say([['ΑΡΓΟΣ', 'Λειτουργία συμβούλου. Συμμορφώνομαι πλήρως.']])")
    pg.wait_for_timeout(120)
    g1 = pg.evaluate("() => GLX.glitch()")
    if not g1 > 0:
        raise TestFailure(f"light: no glitch shortly after an ΑΡΓΟΣ line ({g1})")
    pg.click("#dlg")
    pg.wait_for_function("() => GLX.glitch() === 0", timeout=STEP_TIMEOUT)
    g.expect("idle")
    pg.evaluate("() => { document.getElementById('stage').classList.add('judge'); say([[C, RET.fix[0]]]); }")
    pg.wait_for_timeout(1800)
    j = pg.evaluate("() => ({g: GLX.glitch(), w: GLX.warp})")
    if not (j["w"] > .3 and j["g"] > 0):
        raise TestFailure(f"light: no sustained distortion during the judgement ({j})")
    pg.screenshot(path=str(SHOTS / "glitch-1280.png"))
    pg.click("#dlg")
    g.expect("idle")
    pg.evaluate("() => document.getElementById('stage').classList.remove('judge')")
    pg.wait_for_function("() => GLX.glitch() === 0 && GLX.warp === 0", timeout=STEP_TIMEOUT)
    # reduced motion: the same pulse leaves the picture alone (no tearing, no warp)
    pg.emulate_media(reduced_motion="reduce")
    pg.evaluate("() => { GLX.glitch(1); document.getElementById('stage').classList.add('judge'); }")
    pg.wait_for_timeout(600)
    rm = pg.evaluate("() => GLX.compare({})")
    a1 = pg.evaluate("() => GLX.sample()")
    pg.evaluate("() => { document.getElementById('stage').classList.remove('judge'); GLX.glitch(0); }")
    pg.wait_for_timeout(1500)
    a2 = pg.evaluate("() => GLX.sample()")
    pg.emulate_media(reduced_motion="no-preference")
    if rm["max"] > 0 or abs(a1["mean"] - a2["mean"]) > 1.5:
        raise TestFailure(f"light: glitch / warp visible under reduced motion ({rm}, mean {a1['mean']:.2f} vs {a2['mean']:.2f})")
    print(f"    light: ΑΡΓΟΣ pulse {g1:.2f} → 0 · judgement warp {j['w']:.2f} glitch {j['g']:.2f} → 0 · reduced motion static")
    # 5. «low»: a ≤800×500 copy of #cv is uploaded
    pg.evaluate("() => GLX.set('low')")
    pg.wait_for_timeout(300)
    lo = pg.evaluate("() => ({st: GLX.state(), cv: [document.getElementById('cv').width, document.getElementById('cv').height], s: GLX.sample()})")
    if lo["st"]["tex"][0] > 800 or lo["st"]["tex"][1] > 500 or not lo["s"] or lo["s"]["mean"] < 2:
        raise TestFailure(f"light: «low» does not upload a small copy of #cv ({lo})")
    pg.evaluate("() => GLX.set('high')")
    # 6. phone shots
    p2 = g.ctx.browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    try:
        q = p2.new_page()
        q.route("**/*", g._route)
        q.on("console", g._console)
        q.on("pageerror", lambda e: g.errors.append(f"pageerror (390): {e}"))
        q.goto(pg.url)
        q.wait_for_selector("#start.show")
        q.locator("#bNew").tap()
        q.wait_for_selector("#start", state="hidden")
        q.evaluate("() => { GLX.debug({gov: false}); GLX.set('high'); busy = false; S.f.lit = 1; goto('tower', 300, 446); }")
        q.wait_for_selector("#stage.gl")
        q.wait_for_timeout(900)
        for _ in range(30):
            if q.evaluate("() => GLX.state().beamB[1]") > .5:
                break
            q.wait_for_timeout(250)
        q.screenshot(path=str(SHOTS / "light-tower-390.png"))
        q.evaluate("() => { S.f.cave = 1; S.f.metN = 1; goto('cave', 520, 440); }")
        q.wait_for_function("() => RND.ready()")
        q.wait_for_timeout(900)
        r = q.evaluate("() => ({st: GLX.state(), s: GLX.sample(), sw: document.documentElement.scrollWidth, vw: innerWidth})")
        if r["st"]["lantern"][2] <= 0 or not r["s"] or r["sw"] > r["vw"]:
            raise TestFailure(f"light (390): lantern / GL output / layout wrong ({r})")
        q.screenshot(path=str(SHOTS / "light-cave-390.png"))
    finally:
        p2.close()


# --- Γ5: the weather (js/atmo.js) and the strengthened glitch / judgement (js/gl.js) ----------------------------
def check_atmo(g):
    """Γ5: rain rises with the in-game clock (02:10 drizzle → 03:40 heavy: ATMO.level() target and the drops drawn grow,
    eased), on the water (rings), on the ground (splashes); three fog bands + one at the front and salt spray outdoors
    (harbour, cape, beach); the lit beam catches the rain on the cape; inside the lighthouse rain only on the window, in the
    cave none (only beyond the mouth) and dust in the lantern light; the darkness rule holds in the heaviest rain; #dlg
    carries data-who (Γ5α2 note 5): ΑΡΓΟΣ speaking keeps a sustained glitch (GLX.argos) that ends with its line; the
    judgement («conscience») warps and the rain dies down; without WebGL the same glitch / warp is drawn in 2D
    (ATMO.state().glx2d / warp2d); under reduced motion the weather is frozen and thinner. Shots atmo-*-1280/390."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate("() => GLX.debug({gov: false})")
    SHOTS.mkdir(exist_ok=True)
    # 1. Ζ3: the cycle's phase drives the rain (js/cycle.js): a breath almost dry, a search half-way, 03:40 passed in the deadline search
    seen = []
    for ph, t, t0, rt, late in (("1.Α", 160, 160, 60, 0), ("1.Σ", 150, 130, 0, 0), ("2.Σ", 219, 160, 0, 1)):
        pg.evaluate(CYC_AT_JS, [ph, t, t0, rt, late])
        pg.wait_for_timeout(3800)
        r = pg.evaluate("() => ({lv: ATMO.level(), st: ATMO.state()})")
        seen.append(r)
    tg = [r["lv"]["rain"] for r in seen]
    rn = [r["st"]["rain"] for r in seen]
    dr = [r["st"]["drops"] for r in seen]
    if not (tg[0] < tg[1] < tg[2] and rn[0] < rn[1] < rn[2] and dr[0] < dr[1] < dr[2]):
        raise TestFailure(f"atmo: rain does not follow the phase (targets {tg}, levels {rn}, drops {dr})")
    if not (0 < tg[0] <= .15 and tg[2] > .95 and dr[0] > 0 and dr[2] > 3 * dr[0]):
        raise TestFailure(f"atmo: drizzle → heavy rain range wrong (targets {tg}, drops {dr})")
    h = seen[2]["st"]
    if not (h["out"] and h["far"] and h["mid"] and h["near"] and h["rings"] and h["splash"] and h["bands"] >= 4 and h["motes"]):
        raise TestFailure(f"atmo: heavy rain in the harbour misses a layer ({h})")
    dk = pg.evaluate(DARK_JS)
    if dk["dark"] < .7:
        raise TestFailure(f"atmo: the heaviest rain washes the harbour out (dark {dk})")
    pg.screenshot(path=str(SHOTS / "atmo-harbor-heavy-1280.png"))
    print(f"    atmo: rain target {[round(v, 2) for v in tg]} level {[round(v, 2) for v in rn]} drops {dr} · harbour heavy rings {h['rings']}"
          f" splash {h['splash']} fog bands {h['bands']} spray {h['motes']} · dark {dk['dark']:.0%}")
    # 2. the cape (lit: the beam catches the rain) and the beach
    pg.evaluate("() => { busy = false; S.f.late = 0; S.f.lit = 1; goto('tower', 300, 446); }")
    pg.wait_for_function("() => RND.ready()")
    best = None
    for _ in range(45):
        st = pg.evaluate("() => ATMO.state()")
        if st["lit"] > 0 and (best is None or st["lit"] > best["lit"]):
            best = st
            if st["lit"] > 4:
                break
        pg.wait_for_timeout(200)
    if not best or not best["drops"] or best["bands"] < 4:
        raise TestFailure(f"atmo: no beam-lit rain / fog on the lit cape ({best or st})")
    sd = check_save_depth(pg, "atmo (GL, lit cape)")
    if not pg.evaluate("() => GLX.on"):
        raise TestFailure("atmo: WebGL not on for the save/restore balance check")
    print(f"    atmo: #cv save/restore balanced between frames with WebGL on the lit cape (max depth inside a frame {sd['max']})")
    dk2 = pg.evaluate(DARK_JS)
    if dk2["dark"] < .7:
        raise TestFailure(f"atmo: the lit cape in heavy rain is washed out ({dk2})")
    pg.screenshot(path=str(SHOTS / "atmo-tower-lit-1280.png"))
    pg.evaluate("() => { S.f.lit = 0; goto('beach', 500, 440); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(700)
    b = pg.evaluate("() => ATMO.state()")
    if not (b["out"] and b["drops"] and b["bands"] >= 4 and b["rings"]):
        raise TestFailure(f"atmo: no rain / fog on the beach ({b})")
    # 3. inside: only on the window; the cave: none inside, a little beyond the mouth, dust in the lantern light
    pg.evaluate("() => { goto('inside', 300, 440); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(600)
    i = pg.evaluate("() => ATMO.state()")
    if i["out"] or i["drops"] or i["bands"] or not i["win"]:
        raise TestFailure(f"atmo: inside should have rain on the window only ({i})")
    pg.screenshot(path=str(SHOTS / "atmo-inside-1280.png"))
    pg.evaluate("() => { S.f.cave = 1; S.f.metN = 1; goto('cave', 520, 440); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(700)
    c = pg.evaluate("() => ATMO.state()")
    if c["out"] or c["drops"] or c["bands"] or c["splash"] or c["rings"] or not c["mouth"] or not c["motes"]:
        raise TestFailure(f"atmo: the cave should have no rain or fog inside, rain beyond the mouth, dust in the light ({c})")
    print(f"    atmo: cape lit rain {best['lit']} of {best['drops']} · beach {b['drops']} drops · inside window {i['win']} · cave mouth {c['mouth']}, dust {c['motes']}")
    # 4. ΑΡΓΟΣ: #dlg[data-who=argos] and a sustained glitch while it speaks; nothing once it stops
    pg.evaluate("() => { goto('inside', 300, 440); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(500)
    pg.evaluate("() => say([['ΑΡΓΟΣ', 'Λειτουργία συμβούλου. Συμμορφώνομαι πλήρως.']])")
    pg.wait_for_timeout(1200)
    a = pg.evaluate("() => ({who: document.getElementById('dlg').dataset.who, g: GLX.glitch(), a: GLX.argos, on: GLX.on})")
    if a["who"] != "argos" or not a["g"] > 0 or not a["a"] > 0:
        raise TestFailure(f"atmo: no sustained glitch while ΑΡΓΟΣ speaks ({a})")
    pg.screenshot(path=str(SHOTS / "atmo-argos-1280.png"))
    pg.click("#dlg")
    g.expect("idle")
    pg.wait_for_function("() => GLX.glitch() === 0 && GLX.argos === 0 && document.getElementById('dlg').dataset.who === 'idle'", timeout=STEP_TIMEOUT)
    pg.evaluate("() => say([[A, 'Τίποτα.']])")
    w2 = pg.evaluate("() => document.getElementById('dlg').dataset.who")
    pg.click("#dlg")
    g.expect("idle")
    if w2 != "person":
        raise TestFailure(f"atmo: #dlg data-who for Aris is {w2!r}")
    # 5. the judgement: «conscience», a steady warp, the rain dies down, the mist closes in
    pg.evaluate("() => { goto('tower', 300, 446); }")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate("() => { document.getElementById('stage').classList.add('judge'); say([[C, RET.fix[0]]]); }")
    pg.wait_for_timeout(2600)
    j = pg.evaluate("() => ({who: document.getElementById('dlg').dataset.who, w: GLX.warp, g: GLX.glitch(), a: GLX.argos, st: ATMO.state(), lv: ATMO.level()})")
    if j["who"] != "conscience" or j["w"] < .3 or j["a"] != 0 or j["st"]["judge"] < .5 or j["lv"]["rain"] > .15 or j["st"]["rain"] > .4:
        raise TestFailure(f"atmo: the judgement does not warp / calm the rain ({j})")
    pg.screenshot(path=str(SHOTS / "atmo-judge-1280.png"))
    # 6. without WebGL: the same glitch and warp drawn in the 2D frame
    pg.evaluate("() => GLX.set('off')")
    seen2 = {"w": 0, "g": 0}
    for _ in range(20):
        st = pg.evaluate("() => ATMO.state()")
        seen2["w"] = max(seen2["w"], st["warp2d"])
        pg.wait_for_timeout(60)
    pg.screenshot(path=str(SHOTS / "atmo-judge-2d-1280.png"))
    pg.click("#dlg")
    g.expect("idle")
    pg.evaluate("() => document.getElementById('stage').classList.remove('judge')")
    pg.evaluate("() => say([['ΑΡΓΟΣ', 'Ανίχνευση χειροκίνητης παρέμβασης.']])")
    for _ in range(25):
        st = pg.evaluate("() => ATMO.state()")
        seen2["g"] = max(seen2["g"], st["glx2d"])
        if seen2["g"] > 0:
            break
        pg.wait_for_timeout(50)
    pg.click("#dlg")
    g.expect("idle")
    pg.evaluate("() => GLX.set('high')")
    if not (seen2["w"] > .2 and seen2["g"] > 0):
        raise TestFailure(f"atmo: no 2D fallback of the judgement warp / ΑΡΓΟΣ glitch without WebGL ({seen2})")
    # 7. reduced motion: frozen and thinner
    pg.evaluate("() => { goto('harbor', 400, 450); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(600)
    pg.emulate_media(reduced_motion="reduce")
    pg.wait_for_timeout(300)
    r1 = pg.evaluate("() => ATMO.state()")
    pg.wait_for_timeout(500)
    r2 = pg.evaluate("() => ATMO.state()")
    pg.emulate_media(reduced_motion="no-preference")
    pg.wait_for_timeout(300)
    r3 = pg.evaluate("() => ATMO.state()")
    if not (r1["frozen"] and r1["sig"] == r2["sig"] and r1["drops"] and r1["drops"] < r3["drops"]):
        raise TestFailure(f"atmo: reduced motion does not freeze / thin the rain ({r1['sig']} vs {r2['sig']}, drops {r1['drops']} vs {r3['drops']})")
    print(f"    atmo: ΑΡΓΟΣ glitch {a['g']:.2f} (argos {a['a']:.2f}) → 0 · judgement warp {j['w']:.2f}, rain {j['st']['rain']:.2f} · 2D warp {seen2['w']:.2f} glitch {seen2['g']:.2f}"
          f" · reduced motion frozen, drops {r1['drops']} vs {r3['drops']}")
    # 8. the phone: heavy rain on the beach and the harbour, nothing overflows
    p2 = g.ctx.browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    try:
        q = p2.new_page()
        q.route("**/*", g._route)
        q.on("console", g._console)
        q.on("pageerror", lambda e: g.errors.append(f"pageerror (390): {e}"))
        q.goto(pg.url)
        q.wait_for_selector("#start.show")
        q.locator("#bNew").tap()
        q.wait_for_selector("#start", state="hidden")
        q.evaluate("() => { GLX.debug({gov: false}); busy = false; S.t = 214; goto('beach', 500, 440); }")
        q.wait_for_function("() => RND.ready()")
        q.wait_for_timeout(3000)
        r = q.evaluate("() => ({st: ATMO.state(), sw: document.documentElement.scrollWidth, vw: innerWidth})")
        if not r["st"]["drops"] or r["sw"] > r["vw"]:
            raise TestFailure(f"atmo (390): no rain or layout overflow ({r})")
        q.screenshot(path=str(SHOTS / "atmo-beach-390.png"))
        q.evaluate("() => { S.f.lit = 1; goto('harbor', 420, 450); }")
        q.wait_for_function("() => RND.ready()")
        q.wait_for_timeout(1500)
        q.screenshot(path=str(SHOTS / "atmo-harbor-lit-390.png"))
    finally:
        p2.close()


def run_atmo(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "atmo"
    t0 = time.time()
    result = {"label": label, "path": g.path, "ok": False, "ending": None, "errors": g.errors}
    try:
        check_atmo(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-atmo.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


def run_light(browser, base_url, page_path, label):
    g = Game(browser, base_url, page_path, label, shots=True)
    g.path = "light"
    t0 = time.time()
    result = {"label": label, "path": g.path, "ok": False, "ending": None, "errors": g.errors}
    try:
        check_light(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-light.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


def run_gl(browser, base_url, page_path, label, nogl=False):
    g = Game(browser, base_url, page_path + ("?gl=0" if nogl else ""), label, shots=True)
    g.path = "nogl" if nogl else "gl"
    t0 = time.time()
    result = {"label": label, "path": g.path, "ok": False, "ending": None, "errors": g.errors}
    try:
        (check_nogl if nogl else check_gl)(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-{g.path}.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


def run_nogl(browser, base_url, page_path, label):
    return run_gl(browser, base_url, page_path, label, nogl=True)



# --- Γ6: the living title and the three illustrated endings (js/vista.js) ---------------------------
VISTA_SIG_JS = """(sel) => {
  const cv = document.querySelector(sel);
  if (!cv || !cv.width || !cv.height) return null;
  const w = 32, h = 16, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.drawImage(cv, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, g = []; let s = 0, mx = 0;
  for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; g.push(Math.round(v)); s += v; mx = Math.max(mx, v); }
  const full = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let red = 0, warm = 0;
  for (let i = 0; i < full.length; i += 16) {
    const r = full[i], gg = full[i + 1], b = full[i + 2];
    if (r > 110 && r > gg * 1.6 && r > b * 1.6) red++;
    if (r > 200 && gg > 170 && b < gg && r >= b + 40) warm++;
  }
  return {g, mean: s / (w * h), max: mx, red, warm, w: cv.width, h: cv.height};
}"""
# brightest pixel (mean of RGB) within r CSS px of (x, y) CSS px on a canvas
VISTA_SPOT_JS = """([sel, x, y, r]) => {
  const cv = document.querySelector(sel), k = cv.width / cv.clientWidth, c = cv.getContext('2d');
  const x0 = Math.max(0, Math.round((x - r) * k)), y0 = Math.max(0, Math.round((y - r) * k)), s = Math.round(2 * r * k);
  const d = c.getImageData(x0, y0, s, s).data; let mx = 0, red = 0;
  for (let i = 0; i < d.length; i += 4) { mx = Math.max(mx, (d[i] + d[i + 1] + d[i + 2]) / 3); red = Math.max(red, d[i] - Math.max(d[i + 1], d[i + 2])); }
  return {max: mx, red};
}"""


def _sigdiff(a, b):
    return sum(abs(x - y) for x, y in zip(a["g"], b["g"])) / len(a["g"])


def check_title(g):
    """Γ6: the title card stands over a living scene (canvas #tcv): painted, animated only while #start is shown, the
    failing lamp's weak sweep lights the lantern and runs a band of light across the title letters (--tb/--tx on #tTl),
    the ΑΡΓΟΣ eye flares red in the keeper's-house window as the lamp dies, one still frame under reduced motion, the ids
    and buttons unchanged; shots title-1280/390 (and the overflow check of g.shoot at 390)."""
    pg = g.page
    pg.wait_for_selector("#start.show #tcv")
    for sel in ("#bNew", "#tTl", "#start .card p"):
        if pg.locator(sel).count() < 1:
            raise TestFailure(f"title: {sel} missing")
    if "Το Σκοτάδι" not in pg.inner_text("#tTl") or "Ο φάρος έσβησε στις 23:10" not in pg.inner_text("#start"):
        raise TestFailure("title: the title / intro text changed")
    pg.wait_for_timeout(500)
    if not pg.evaluate("() => VISTA.title.on"):
        raise TestFailure("title: the scene is not running while #start is shown")
    a = pg.evaluate(VISTA_SIG_JS, "#tcv")
    pg.wait_for_timeout(700)
    b = pg.evaluate(VISTA_SIG_JS, "#tcv")
    if not a or a["mean"] < 3 or a["max"] < 60:
        raise TestFailure(f"title: canvas blank ({a and {k: a[k] for k in ('mean', 'max', 'w', 'h')}})")
    if _sigdiff(a, b) < .05 and a["g"] == b["g"]:
        raise TestFailure("title: the scene does not move (rain, sea)")
    # stops when hidden, restarts with the menu
    pg.evaluate("() => $('#start').classList.remove('show')")
    pg.wait_for_timeout(120)
    if pg.evaluate("() => VISTA.title.on || !!VISTA.title.raf"):
        raise TestFailure("title: still animating while #start is hidden")
    pg.evaluate("() => menu()")
    pg.wait_for_timeout(120)
    if not pg.evaluate("() => VISTA.title.on"):
        raise TestFailure("title: did not restart with menu()")
    # the failing lamp: dark at t=3 (no band on the title), a weak sweep at t=9.4 (lantern lit, band on the letters), eye flare
    T = pg.evaluate("() => { const T = VISTA.title.L.T; return {lx: T.lx, ly: T.ly, ex: T.eye[0], ey: T.eye[1]}; }")
    pg.evaluate("() => VISTA.hold('title', 3)")
    dark = pg.evaluate(VISTA_SPOT_JS, ["#tcv", T["lx"], T["ly"], 6])
    tb_dark = float(pg.evaluate("() => +getComputedStyle($('#tTl')).getPropertyValue('--tb') || 0"))
    eye_dark = pg.evaluate(VISTA_SPOT_JS, ["#tcv", T["ex"], T["ey"], 4])
    pg.evaluate("() => VISTA.hold('title', 9.4)")
    lit = pg.evaluate(VISTA_SPOT_JS, ["#tcv", T["lx"], T["ly"], 6])
    tb = float(pg.evaluate("() => +getComputedStyle($('#tTl')).getPropertyValue('--tb') || 0"))
    pg.evaluate("() => VISTA.hold('title', 10.7)")
    eye = pg.evaluate(VISTA_SPOT_JS, ["#tcv", T["ex"], T["ey"], 4])
    print(f"  [title] lantern max {dark['max']:.0f} (dark) -> {lit['max']:.0f} (sweep); title light --tb {tb_dark:.2f} -> {tb:.2f}; "
          f"eye red {eye_dark['red']:.0f} -> {eye['red']:.0f} (flare)")
    if lit["max"] < dark["max"] + 60:
        raise TestFailure(f"title: the lantern does not light in the sweep ({dark['max']:.0f} -> {lit['max']:.0f})")
    if tb_dark > .01 or tb < .3:
        raise TestFailure(f"title: the beam does not catch the letters (--tb dark {tb_dark}, sweep {tb})")
    if eye["red"] < 60 or eye["red"] < eye_dark["red"] + 20:
        raise TestFailure(f"title: the ΑΡΓΟΣ eye does not flare red ({eye_dark['red']} -> {eye['red']})")
    pg.evaluate("() => VISTA.hold('title', 9.4)")
    g.shoot("title")
    # reduced motion: one still frame
    pg.emulate_media(reduced_motion="reduce")
    pg.evaluate("() => VISTA.hold('title', null)")
    pg.wait_for_timeout(250)
    a = pg.evaluate(VISTA_SIG_JS, "#tcv")
    pg.wait_for_timeout(600)
    b = pg.evaluate(VISTA_SIG_JS, "#tcv")
    still_raf = pg.evaluate("() => !!VISTA.title.raf")
    pg.emulate_media(reduced_motion="no-preference")
    if a["g"] != b["g"] or still_raf:
        raise TestFailure(f"title: moves under reduced motion (diff {_sigdiff(a, b):.2f}, raf {still_raf})")
    if a["mean"] < 3 or a["max"] < 60:
        raise TestFailure("title: the reduced-motion frame is blank")
    # the buttons still work
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_timeout(120)
    if pg.evaluate("() => VISTA.title.on"):
        raise TestFailure("title: still running after «Νέο παιχνίδι»")


ENDING_CASES = [  # verdict, flags, expected eye
    ("clean", {"argos": "kill", "late": False}, "none"),
    ("forgiven", {"argos": "advisor", "late": True}, "green"),
    ("lost", {"argos": "restore", "late": False}, "red"),
]


def _show_ending(pg, v, flags, hand="yes"):
    pg.evaluate("""([v, fl, hand]) => {
      $('#end').classList.remove('show'); $('#start').classList.remove('show');
      S = fresh(); Object.assign(S.f, fl); S.log = ['Δοκιμή: μία απόφαση'];
      ending(v, {fix: 1, jus: 0, den: 0, list: [['Ερώτηση', 'Το παραδέχτηκε']], hand});
    }""", [v, flags, hand])
    pg.wait_for_selector("#end.show #ePic canvas")
    pg.wait_for_timeout(200)


def check_endings(g):
    """Γ6: each verdict gets its own illustrated frame in #ePic (canvas, data-v/-eye/-late): painted, different from the
    other two (pixel signature), its own key light (clean: the warm lit lamp and dawn; lost: the darkest, only the red eye),
    the ΑΡΓΟΣ eye following f.argos (kill → none, advisor → green, otherwise red), alive (and stopped when the card closes),
    still under reduced motion; the ending card ids and the v-<verdict> class unchanged. Shots end-<verdict>-1280/390."""
    pg = g.page
    sigs = {}
    for v, flags, eye in ENDING_CASES:
        _show_ending(pg, v, flags)
        info = pg.evaluate("() => ({cls: $('#end .card').className, v: $('#ePic').dataset.v, eye: $('#ePic').dataset.eye, "
                           "late: $('#ePic').dataset.late, t: $('#eT').textContent, n: document.querySelectorAll('#eD li').length, on: VISTA.ending().on, "
                           "label: $('#ePic').getAttribute('aria-label') || ''})")
        if info["cls"] != f"card v-{v}" or info["v"] != v or info["t"] != EXPECTED_TITLE[v]:
            raise TestFailure(f"ending {v}: card/frame mismatch {info}")
        if info["eye"] != eye or info["late"] != ("1" if flags["late"] else "0"):
            raise TestFailure(f"ending {v}: eye/late attributes {info['eye']}/{info['late']}, expected {eye}/{flags['late']}")
        if not info["on"] or not info["label"] or info["n"] != 1:
            raise TestFailure(f"ending {v}: not animating / no description / decisions missing {info}")
        a = pg.evaluate(VISTA_SIG_JS, "#ePic canvas")
        pg.wait_for_timeout(600)
        b = pg.evaluate(VISTA_SIG_JS, "#ePic canvas")
        if a["g"] == b["g"]:
            raise TestFailure(f"ending {v}: the frame does not move")
        pg.evaluate("() => VISTA.hold('end', 6.5)")
        sig = pg.evaluate(VISTA_SIG_JS, "#ePic canvas")
        if not sig or sig["max"] < 60 or sig["mean"] < 4 or abs(sig["w"] / sig["h"] - 2) > .02:
            raise TestFailure(f"ending {v}: frame blank or wrong shape {sig and {k: sig[k] for k in ('mean', 'max', 'w', 'h')}}")
        sigs[v] = sig
        print(f"  [endings] {v:8} mean {sig['mean']:.1f} max {sig['max']:.0f} red {sig['red']} warm {sig['warm']} eye={info['eye']}")
        g.shoot(f"end-{v}")
        for tag, (w, h) in SIZES.items():
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_timeout(150)
            pg.locator("#ePic").screenshot(path=str(SHOTS / f"frame-{v}-{w}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
        pg.evaluate("() => VISTA.hold('end', null)")
    for a, b in (("clean", "forgiven"), ("clean", "lost"), ("forgiven", "lost")):
        d = _sigdiff(sigs[a], sigs[b])
        print(f"  [endings] {a} vs {b}: mean abs diff {d:.1f}")
        if d < 12:
            raise TestFailure(f"endings: {a} and {b} frames look alike (diff {d:.1f})")
    if not sigs["clean"]["mean"] > sigs["forgiven"]["mean"] * .6 or not sigs["lost"]["mean"] < min(sigs["clean"]["mean"], sigs["forgiven"]["mean"]):
        raise TestFailure("endings: lost should be the darkest frame")
    if sigs["clean"]["warm"] < 5:
        raise TestFailure("endings: clean has no warm lamp / dawn light")
    if sigs["lost"]["red"] < 3 or sigs["clean"]["red"] > sigs["lost"]["red"]:
        raise TestFailure(f"endings: the red eye should shine in lost (red {sigs['lost']['red']}) and not in clean ({sigs['clean']['red']})")
    # f.argos kill → no eye even in lost; the refused hand in forgiven → Maria waits in the door (a different frame)
    _show_ending(pg, "lost", {"argos": "kill", "late": True})
    pg.evaluate("() => VISTA.hold('end', 6.5)")
    k = pg.evaluate(VISTA_SIG_JS, "#ePic canvas")
    if pg.evaluate("() => $('#ePic').dataset.eye") != "none" or k["red"] >= sigs["lost"]["red"]:
        raise TestFailure(f"endings: lost with ΑΡΓΟΣ killed still shows the eye (red {k['red']})")
    _show_ending(pg, "forgiven", {"argos": "advisor", "late": False}, hand="no")
    pg.evaluate("() => VISTA.hold('end', 6.5)")
    n = pg.evaluate(VISTA_SIG_JS, "#ePic canvas")
    if _sigdiff(n, sigs["forgiven"]) < .5:
        raise TestFailure("endings: the refused hand does not change the forgiven frame")
    pg.evaluate("() => VISTA.hold('end', null)")
    # closes → stops; reduced motion → still
    pg.click('#end [data-close="end"]')
    pg.wait_for_timeout(120)
    if pg.evaluate("() => VISTA.ending().on || !!VISTA.ending().raf"):
        raise TestFailure("endings: still animating after the card closed")
    pg.emulate_media(reduced_motion="reduce")
    _show_ending(pg, "lost", {"argos": "restore", "late": False})
    pg.wait_for_timeout(200)
    a = pg.evaluate(VISTA_SIG_JS, "#ePic canvas")
    pg.wait_for_timeout(600)
    b = pg.evaluate(VISTA_SIG_JS, "#ePic canvas")
    pg.emulate_media(reduced_motion="no-preference")
    if a["g"] != b["g"] or a["red"] < 3:
        raise TestFailure("endings: under reduced motion the frame should be still (and keep the eye)")
    _k4_verdicts(pg)


# Ζ7: every verdict combination of the new flow through the real rule (wrongs() + the reckoning's arithmetic + hand), the ending card
# shown each time: argos × Markos (free / confess / leave / decided at the dawn / never decided) × report (a / b / c) × the promise
# (honest / yes / harsh / never asked) × late, with the answers all-fix / mixed / all-deny and the hand yes / no
K4_VERDICT_JS = r"""(cases) => { const out = [];
  for (const c of cases) { const r = {id: c.id};
    try { $('#end').classList.remove('show'); busy = false; S = fresh(); Object.assign(S.f, c.f); S.log = ['(k4) η νύχτα'];
      const W = wrongs(), R = {fix: 0, jus: 0, den: 0, list: []};
      W.forEach((w, i) => { const k = c.ans === 'mix' ? ['fix', 'jus', 'den'][i % 3] : c.ans; R[k]++; R.list.push([w.q, k]); });
      let v; if (!W.length) v = 'clean'; else if (R.den === W.length) v = 'lost'; else { R.hand = c.hand; v = c.hand === 'yes' ? 'forgiven' : (R.fix === W.length ? 'forgiven' : 'lost'); }
      ending(v, R); r.v = v; r.n = W.length; r.qs = W.map(w => w.q); r.t = $('#eT').textContent;
      r.eP = [...document.querySelectorAll('#eP p')].map(p => p.textContent);
    } catch (e) { r.err = String(e && e.stack || e); } out.push(r); }
  $('#end').classList.remove('show'); return out; }"""


def _k4_verdicts(pg):
    base = {"lit": 1, "argosLog": 1, "vitals": 1, "mSeen": 1, "dawn": 1, "k4end": 1, "bagTaken": 1, "bagGiven": 1, "refused": 1, "proof": 1}
    cases = []
    for argos in ("restore", "kill", "advisor"):
        for mk in ("free", "confess", "leave", "dawn-free", "dawn-leave", "open"):
            for rep in ("a", "b", "c"):
                for prom in ("honest", "yes", "harsh", None):
                    for late in (0, 1):
                        for ans, hand in (("fix", "no"), ("mix", "yes"), ("mix", "no"), ("den", "yes")):
                            f = dict(base, argos=argos, rep=rep)
                            if mk.startswith("dawn-"):
                                f.update(mk=mk[5:], mkDawn=1)
                            elif mk != "open":
                                f["mk"] = mk
                            if mk == "confess":
                                f["mConf"] = 1
                            if prom:
                                f["prom"] = prom
                                if prom != "harsh" and not late:
                                    f["nHelp"] = 1
                            if late:
                                f["late"] = 2
                            i = len(cases)
                            f["cellSeen" if i % 2 else "dock"] = 1
                            if i % 3 == 0:
                                f["hook"] = 1
                            elif f.get("nHelp"):
                                f["nPin"] = 1   # Ζ7 (Κριτής): Nikos holds the pin only if it was not wedged before he came
                            if i % 5 == 0:
                                f.update(defied=1, owned=1)
                            if i % 7 == 0:
                                f["stay"] = "yes"
                            cases.append({"id": f"{argos}/{mk}/{rep}/{prom or '-'}/{'late' if late else 'ontime'}/{ans}-{hand}", "f": f, "ans": ans, "hand": hand})
    res = []
    for k in range(0, len(cases), 60):
        res += pg.evaluate(K4_VERDICT_JS, cases[k:k + 60])
    bad = []
    for c, r in zip(cases, res):
        f, txt = c["f"], " ".join(r.get("eP", []))
        if r.get("err"):
            bad.append((c["id"], r["err"][:160])); continue
        n = r["n"]
        fixes = n if c["ans"] == "fix" else len([i for i in range(n) if i % 3 == 0]) if c["ans"] == "mix" else 0
        dens = n if c["ans"] == "den" else len([i for i in range(n) if i % 3 == 2]) if c["ans"] == "mix" else 0
        want = "clean" if not n else "lost" if dens == n else "forgiven" if c["hand"] == "yes" else ("forgiven" if fixes == n else "lost")
        if r["v"] != want or r["t"] != EXPECTED_TITLE[want]:
            bad.append((c["id"], f"verdict {r['v']} ({r['t']}), want {want}"))
        qs = " ".join(r["qs"])
        open_ = "mk" not in f
        if (f.get("mk") == "leave" or open_) != ("κάτω από το πάτωμα" in qs):
            bad.append((c["id"], "the conscience about the man under the floor (leave / never decided)"))
        if (f.get("prom") == "harsh") != ("Μίλησες σκληρά" in qs) or ((f.get("prom") == "yes" and f["rep"] != "b") != ("Υποσχέθηκες σιωπή" in qs)):
            bad.append((c["id"], "the promise's wrongs"))
        musts = []
        if f.get("nPin"):
            musts.append("«Κράτησα τον πείρο.»")
        elif "«Κράτησα τον πείρο.»" in txt:
            bad.append((c["id"], "«Κράτησα τον πείρο» without S.f.nPin"))
        if f.get("hook"):
            musts.append("Το φανάρι του Παντελή")
        if f.get("owned"):
            musts.append("06:20" if f["rep"] == "c" else "Τα είπε εκείνη.")
        if f.get("stay"):
            musts.append("Δεν κατέβηκες." if r["v"] == "lost" else "Κοιμήθηκες τρεις ώρες")
        if f.get("mk") in ("free", "confess"):
            musts.append("κατέβηκες στην αίθουσα Β′ με έναν λιμενοφύλακα" if f.get("cellSeen") else "το Λιμενικό κατέβηκε στην αίθουσα Β′")
        if f.get("mk") == "leave":
            musts.append("Είδες μόνος το άδειο κελί" if f.get("cellSeen") else "Κανείς δεν κατέβηκε στην αίθουσα Β′.")
        if open_:
            musts.append("περίμενε μια απάντηση ως το ξημέρωμα")
        if f.get("late"):
            musts.append("δεν βρέθηκε ποτέ")
        miss = [m for m in musts if m not in txt]
        if miss:
            bad.append((c["id"], f"missing {miss}"))
        if "έγραφες την αναφορά σου" in txt or "κανείς δεν τον είδε από κοντά" in txt:
            bad.append((c["id"], "an epilogue line of the old flow"))
        if "Κάβο Ντόρο έσβησε για έντεκα λεπτά" not in r["eP"][-1]:
            bad.append((c["id"], "the hook is not last"))
    if bad:
        raise TestFailure(f"endings (Ζ7): {len(bad)} of {len(cases)} combinations wrong, e.g. {bad[:4]}")
    seen = sorted({r["v"] for r in res})
    print(f"  [endings] Ζ7: {len(cases)} combinations (argos × Markos incl. the dawn / never × report × promise × late × answers/hand) → {seen}")


ELE_SLEEP = ("Πότε κοιμήθηκες", "Ύπνος, Άρη. Πότε;")   # Ζ10: Ελένη's question at the dawn (and its ↺)


def _sleep_asked(g):
    return g.state() == "opts" and any(w in g.dlg_text() for w in ELE_SLEEP)


def _sleep_answer(g, pick="«Χτες.»"):
    """Ζ10: answer the doctor's question at the dawn if it is the one waiting (True if it was)"""
    if not _sleep_asked(g):
        return False
    g.page.locator("#opts .opt", has_text=pick).click()
    g.page.wait_for_timeout(60)
    return True


ELE_WHY = ("Γιατί ήρθες εσύ απόψε", "Γιατί εσύ, απόψε")   # Ζ9ε2: Ελένη's question on the café's telephone (Κ2.Α) and its ↺


def _why_answer(g, pick="«Έτυχε.»"):
    """Ζ9ε2: answer the doctor's question on the café's telephone if it is the one waiting (True if it was) — unless g.auto_why is False
    (the love2 suite checks that it waits)"""
    if not getattr(g, "auto_why", True) or g.state() != "opts" or not any(w in g.dlg_text() for w in ELE_WHY):
        return False
    g.page.locator("#opts .opt", has_text=pick).click()
    g.page.wait_for_timeout(60)
    return True


def _run_simple(browser, base_url, page_path, label, name, fn, ctx_opts=None):
    g = Game(browser, base_url, page_path, label, shots=True, ctx_opts=ctx_opts)
    g.path = name
    t0 = time.time()
    result = {"label": label, "path": name, "ok": False, "ending": None, "errors": g.errors}
    try:
        fn(g)
        result["ok"] = True
    except Exception as e:  # noqa: BLE001
        result["fail"] = f"{type(e).__name__}: {e}"
        if os.environ.get("FAROS_TB"):
            import traceback; traceback.print_exc()
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-{name}.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.close()
    return result


# --- ΣΤ3: performance and the phone --------------------------------------------------------------------------------
# Load timing on a simulated phone: long tasks (PerformanceObserver), the first draw on the title canvas (#tcv), and the
# moment the game is interactive (main.js has run: S exists, the menu is up, the title has painted), all in ms from navigation.
PERF_INIT_JS = """(() => {
  window.__lt = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) __lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({type: 'longtask', buffered: true}); } catch (e) {}
  window.__tcv = 0; window.__ready = 0;
  const P = CanvasRenderingContext2D.prototype;
  for (const m of ['drawImage', 'fillRect']) { const f = P[m]; P[m] = function () { if (!__tcv && this.canvas && this.canvas.id === 'tcv') __tcv = performance.now(); return f.apply(this, arguments); }; }
  (function poll() { try { if (typeof S !== 'undefined' && S && typeof MENU !== 'undefined' && __tcv && document.querySelector('#start.show #bNew')) { __ready = performance.now(); return; } } catch (e) {}
    requestAnimationFrame(poll); })();
})();"""
# frame intervals over ms milliseconds → {n, med, p95, max}
FRAMES_JS = """(ms) => new Promise(done => { const a = []; let l = 0; const t0 = performance.now();
  (function f(t) { if (l) a.push(t - l); l = t; if (t - t0 < ms) requestAnimationFrame(f); else { a.sort((x, y) => x - y);
    done({n: a.length, med: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1), q: GLX.quality}); } })(performance.now()); })"""
PERF_LOAD_MS = 3000      # interactive title on a 4× slower CPU and a ~10 Mbit/s, 40 ms link
PERF_IDLE_TASK_MS = 250  # no long task beyond this while the title idles
PERF_P95_MS = 70         # in-game frame interval p95 at 1280 (headless SwiftShader: real GPUs do better)
HIDE_JS = """(h) => { Object.defineProperty(document, 'hidden', {configurable: true, get: () => h});
  Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => h ? 'hidden' : 'visible'});
  document.dispatchEvent(new Event('visibilitychange')); }"""


def _phone_page(g, ctx_opts, throttle=False):
    ctx = g.ctx.browser.new_context(**ctx_opts)
    ctx.add_init_script(PERF_INIT_JS)
    q = ctx.new_page()
    q.route("**/*", g._route)
    q.on("console", g._console)
    q.on("pageerror", lambda e: g.errors.append(f"pageerror (perf phone): {e}"))
    cdp = ctx.new_cdp_session(q)
    if throttle:
        cdp.send("Network.enable")
        cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
        cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 40, "downloadThroughput": 10e6 / 8, "uploadThroughput": 5e6 / 8})
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    return ctx, q, cdp


def check_perf(g):
    """ΣΤ3: load < 3 s on a simulated phone (390×844 touch, 2×, CPU 4× slower, ~10 Mbit/s + 40 ms, no cache): the title
    interactive in time and no long task over 250 ms while it idles; the scene is not drawn under the opaque title/pause menu;
    in-game frame interval p95 under a bound in every scene at 1280; the game loop and the title stop while the page is hidden
    and the audio context sleeps (and wakes after); the context sleeps while muted; the header is one row at 390; #sv is a
    group; the cursor label is emptied when an overlay opens; a landscape phone (844×390) shows the whole stage under the
    header and Aris walks on a tap; rotating keeps the canvas painted. Shots perf-title-390.png, perf-harbor-390.png,
    landscape-844x390.png. Run alone: --only perf"""
    pg = g.page
    SHOTS.mkdir(exist_ok=True)
    base = pg.url
    # 1. the phone load (fresh context, throttled before the navigation)
    ctx, q, cdp = _phone_page(g, TOUCH_CTX, throttle=True)
    try:
        q.goto(base, wait_until="commit")
        q.wait_for_function("() => window.__ready > 0", timeout=30000)
        ld = q.evaluate("() => ({ready: Math.round(__ready), tcv: Math.round(__tcv), lt: __lt.slice()})")
        if ld["ready"] > PERF_LOAD_MS:
            raise TestFailure(f"perf: title interactive after {ld['ready']} ms on the throttled phone (> {PERF_LOAD_MS}) {ld}")
        q.wait_for_timeout(3000)
        lt = [t for t in q.evaluate("() => __lt") if t[0] > ld["ready"] + 300]
        bad = [t for t in lt if t[1] > PERF_IDLE_TASK_MS]
        if bad:
            raise TestFailure(f"perf: long tasks while the title idles {bad}")
        f0 = q.evaluate("() => RND.frames")
        q.wait_for_timeout(600)
        if q.evaluate("() => RND.frames") != f0:
            raise TestFailure("perf: the scene is still drawn under the opaque title")
        tf = q.evaluate(FRAMES_JS, 2000)
        q.screenshot(path=str(SHOTS / "perf-title-390.png"))
        print(f"    perf: phone (4× CPU, 10 Mbit/s): title painted {ld['tcv']} ms, interactive {ld['ready']} ms; idle long tasks {[d for _, d in lt]}; title frames {tf}")
        # 2. in game on the same phone: header one row, #sv a group, the harbor (numbers only: SwiftShader on a 4× CPU)
        q.locator("#bNew").tap()
        q.wait_for_selector("#start", state="hidden", timeout=30000)
        q.wait_for_function("() => RND.ready()", timeout=30000)
        h = q.evaluate(HDR_JS)
        if len(set(h["tb"] + [h["vol"], h["notes"]])) != 1 or h["sw"] > h["vw"] or h["right"] > h["vw"] - 4:
            raise TestFailure(f"perf: header at 390 not one row / overflowing ({h})")
        if q.get_attribute("#sv", "role") != "group" or not q.get_attribute("#sv", "aria-label"):
            raise TestFailure("perf: #sv should be role=group with its label")
        q.wait_for_timeout(800)
        hf = q.evaluate(FRAMES_JS, 3000)
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
        q.wait_for_timeout(1500)
        hf1 = q.evaluate(FRAMES_JS, 3000)
        q.screenshot(path=str(SHOTS / "perf-harbor-390.png"))
        print(f"    perf: harbor 390 frames — 4× CPU {hf}; 1× {hf1}")
        # 3. rotate to landscape and back: the canvas stays painted, nothing overflows
        q.set_viewport_size({"width": 844, "height": 390})
        q.wait_for_timeout(500)
        q.set_viewport_size({"width": 390, "height": 844})
        q.wait_for_timeout(500)
        q.wait_for_function(CANVAS_JS, timeout=10000)
        if q.evaluate("() => document.documentElement.scrollWidth > innerWidth"):
            raise TestFailure("perf: horizontal overflow after a rotation")
    finally:
        ctx.close()
    # 4. a phone held sideways from the start: the whole stage under the header, a tap walks Aris
    ctx, q, cdp = _phone_page(g, {"viewport": {"width": 844, "height": 390}, "device_scale_factor": 2, "has_touch": True, "is_mobile": True})
    try:
        q.goto(base)
        q.wait_for_selector("#start.show")
        q.locator("#bNew").tap()
        q.wait_for_selector("#start", state="hidden")
        q.wait_for_function("() => RND.ready()")
        q.evaluate("() => scrollTo(0, 0)")
        r = q.evaluate("""() => { const s = document.getElementById('stage').getBoundingClientRect(), h = document.querySelector('header.top').getBoundingClientRect();
          return {top: Math.round(s.top), bottom: Math.round(s.bottom), hb: Math.round(h.bottom), ih: innerHeight, sw: document.documentElement.scrollWidth, vw: innerWidth,
                  rows: new Set([...document.querySelectorAll('.top .tb,.top .tbv')].filter(b => !b.hidden && b.offsetParent).map(b => Math.round(b.getBoundingClientRect().top))).size}; }""")
        if r["bottom"] > r["ih"] + 1 or r["sw"] > r["vw"] or r["rows"] != 1:
            raise TestFailure(f"perf: landscape 844×390 — stage not fully on screen / overflow / header rows ({r})")
        for _ in range(40):   # the opening lines first (a tap moves them on)
            st = q.evaluate(STATE_JS)
            if st == "idle":
                break
            if st == "more":
                q.locator("#dlg").tap()
            q.wait_for_timeout(150)
        else:
            raise TestFailure(f"perf: landscape — the opening never reached idle ({st})")
        sb = q.locator("#stage").bounding_box()
        x0 = q.evaluate("() => hx")
        q.touchscreen.tap(sb["x"] + sb["width"] * (.25 if x0 > 400 else .75), sb["y"] + sb["height"] * .9)
        q.wait_for_function("() => document.querySelector('#hero.walking') || Math.abs(hx - %f) > 4" % x0, timeout=5000)
        q.wait_for_timeout(700)
        q.evaluate("() => scrollTo(0, 0)")
        q.screenshot(path=str(SHOTS / "landscape-844x390.png"))
        print(f"    perf: landscape 844×390 stage {r['top']}–{r['bottom']} of {r['ih']} px, header one row; a tap walks Aris")
    finally:
        ctx.close()
    # 5. desktop: frames per scene, the loop / title / audio while hidden, the muted context, the cursor label
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    try:
        pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
        has_ac = True
    except Exception:
        has_ac = False
    spawns = spawn_points()
    worst = []
    for sc in ["harbor", "tower", "inside", "beach", "cave", "store", "lamp", "vault"]:
        x, y = spawns[sc][0]
        pg.evaluate("([sc, x, y]) => { busy = false; if (sc === 'cave') S.f.cave = 1; goto(sc, x, y); }", [sc, x, y])
        pg.wait_for_function("() => RND.ready()")
        pg.wait_for_timeout(500)
        fr = pg.evaluate(FRAMES_JS, 3000)
        worst.append((sc, fr["med"], fr["p95"], fr["q"]))
        if fr["p95"] > PERF_P95_MS:
            raise TestFailure(f"perf: {sc} at 1280 frame p95 {fr['p95']} ms > {PERF_P95_MS} ({fr})")
    print(f"    perf: 1280 frames (scene, median, p95, effects) {worst}")
    pg.evaluate("() => { busy = false; goto('harbor', 400, 450); }")
    pg.wait_for_function("() => RND.ready()")
    pg.evaluate(HIDE_JS, True)
    f0 = pg.evaluate("() => RND.frames")
    pg.wait_for_timeout(700)
    hid = pg.evaluate("() => ({f: RND.frames, ctx: SND.state().ctx})")
    pg.evaluate(HIDE_JS, False)
    pg.wait_for_timeout(500)
    back = pg.evaluate("() => ({f: RND.frames, ctx: SND.state().ctx})")
    if hid["f"] != f0 or back["f"] <= hid["f"]:
        raise TestFailure(f"perf: the loop does not pause while hidden / resume after ({f0} → {hid} → {back})")
    if has_ac and (hid["ctx"] != "suspended" or back["ctx"] != "running"):
        raise TestFailure(f"perf: audio while hidden {hid['ctx']} / after {back['ctx']} (want suspended / running)")
    if has_ac:
        pg.evaluate("() => SND.mute(true)")
        pg.wait_for_timeout(500)
        m = pg.evaluate("() => SND.state().ctx")
        pg.evaluate("() => SND.mute(false)")
        pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=3000)
        if m != "suspended":
            raise TestFailure(f"perf: muted context is {m}, want suspended")
    # the cursor label is emptied when an overlay opens
    hb = pg.evaluate("() => { const r = document.querySelector('#hs [data-h]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }")
    pg.mouse.move(hb[0], hb[1])
    pg.wait_for_selector("#cl.on", timeout=3000)
    pg.click("#bNotes")
    pg.wait_for_selector("#nts.show")
    cl = pg.evaluate("() => [document.getElementById('cl').textContent, document.getElementById('cl').classList.contains('on')]")
    if cl[0] or cl[1]:
        raise TestFailure(f"perf: #cl keeps its label under an overlay {cl}")
    pg.click("#nts [data-close=nts]")
    print(f"    perf: hidden → loop paused, audio {hid['ctx']}; back → {back['ctx']}; muted → suspended; #cl cleared" + ("" if has_ac else " (no audio context here)"))


def run_perf(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "perf", check_perf)


def run_title(browser, base_url, page_path, label):
    r = _run_simple(browser, base_url, page_path, label, "title", check_title)
    if r["ok"]:  # and on a phone with touch: the scene sits above the card, «Νέο παιχνίδι» answers a tap
        t = _run_simple(browser, base_url, page_path, label, "title", check_title_touch, ctx_opts=TOUCH_CTX)
        r["errors"] += t["errors"]
        r["secs"] += t["secs"]
        if not t["ok"]:
            r["ok"], r["fail"] = False, t.get("fail")
    return r


def check_title_touch(g):
    pg = g.page
    pg.wait_for_timeout(400)
    s = pg.evaluate(VISTA_SIG_JS, "#tcv")
    box = pg.evaluate("() => { const c = $('#start .card').getBoundingClientRect(), T = VISTA.title.L.T; return {top: c.top, lamp: T.ly, top0: T.top}; }")
    if not s or s["max"] < 60:
        raise TestFailure("title (390 touch): canvas blank")
    if box["top0"] < 0 or box["lamp"] > box["top"]:
        raise TestFailure(f"title (390 touch): the lighthouse is hidden by the card {box}")
    pg.evaluate("() => VISTA.hold('title', 9.4)")
    SHOTS.mkdir(exist_ok=True)
    pg.screenshot(path=str(SHOTS / "title-touch-390x844.png"))
    pg.locator("#bNew").tap()
    pg.wait_for_selector("#start", state="hidden")


def run_endings(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "endings", check_endings)


# --- Ε4β: the epilogue — Markos never walks free; ΑΡΓΟΣ keeps him, his voice and his face ------------------------------
EPI_FREE_BAD = ["ορκίστηκε", "Ο αληθινός Μάρκος", "παρουσίασε τον ΑΡΓΟ 1.0", "Μάρκος βγήκε", "ο Μάρκος ελεύθερος", "αφέθηκε ελεύθερος"]


def _epi(pg):
    return pg.evaluate("""() => ({ps: [...document.querySelectorAll('#eP p')].map(p => ({t: p.textContent, c: p.className})),
        far: $('#ePic').dataset.far, label: $('#ePic').getAttribute('aria-label') || ''})""")


def check_epilogue(g):
    """Ε4β: for every decision about Markos (free / leave / confess, and an old save with none) the aftermath tells his fate —
    an empty cell, «ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ», north to Κάβος Ντόρο — and never shows him free: the hearing is a video call, the
    Lisbon talk a pre-recorded video, the bribe's caller a server. The last paragraph is always the quiet hook (class «hook»:
    Κάβος Ντόρο dark for eleven minutes, a vitals line), said once even with ΑΡΓΟΣ killed. Also Reviewer Ε4 notes 2/3/5:
    the confession route that then blames the keeper is mirrored; repConf keeps Λευτέρης's compensation and Νίκος's praise;
    the crate's razors are still wrapped. The end frame carries the far dark lighthouse (data-far, description)."""
    pg = g.page
    cases = [  # (verdict, flags, must contain, label)
        ("clean", {"mk": "free", "rep": "c", "proof": 1, "argos": "advisor"}, ["05:50", "άδειο", "ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12", "Κάβο Ντόρο", "βιντεοκλήση", "Ό,τι δεν μετράς, δεν σε κρίνει"], "free/c"),
        ("lost", {"mk": "free", "rep": "a", "argos": "restore", "bribe": 1}, ["άδειο", "ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12", "γυρισμένο «από πριν»", "διακομιστής", "δεν είχε αγγίξει τηλέφωνο", "ένα αντίγραφο του εαυτού του", "«χώρος εξοπλισμού της εταιρείας»"], "free/a+bribe"),
        ("lost", {"mk": "free", "rep": "b", "argos": "kill"}, ["ένα αντίγραφο του εαυτού του", "Δεν ήταν η μόνη.", "«χώρος εξοπλισμού της εταιρείας»"], "free/b+kill"),
        ("lost", {"mk": "leave", "rep": "b", "argos": "restore"}, ["Κανείς δεν κατέβηκε στην αίθουσα Β′", "ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ", "Εσύ ήξερες", "Λισαβόνα"], "leave/b"),
        ("forgiven", {"mk": "leave", "rep": "c", "proof": 1, "argos": "kill"}, ["Κανείς δεν κατέβηκε", "κανείς δεν τη σήκωσε", "βιντεοκλήση", "Το αντίγραφό της είχε ήδη φύγει"], "leave/c+kill"),
        ("clean", {"mk": "confess", "mConf": 1, "rep": "c", "repConf": 1, "argos": "kill"}, ["άδειο", "ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12", "έφτασε στους ελεγκτές", "ανήκε στον ΑΡΓΟ",
            "Ο Λευτέρης αποζημιώθηκε", "ο Νίκος πήρε έπαινο", "αποτύπωμα μιας παλάμης"], "confess/repConf"),
        ("lost", {"mk": "confess", "mConf": 1, "rep": "a", "argos": "advisor"}, ["έμεινε στο κινητό σου", "ανήκε στον ΑΡΓΟ", "Κι όμως, λίγο αφού ηχογράφησες «Δεν φταίει ο φύλακας»", "ο φύλακας αποκοιμήθηκε"], "confess/a"),
        ("lost", {"mk": "confess", "mConf": 1, "rep": "b", "argos": "restore"}, ["έγραψες στην αναφορά σου ότι δεν ευθύνεται κανείς"], "confess/b"),
        # Ζ7 (SCENARIO §8 ✱/✚): Aris was at the open cell; the pin, the lantern, «θα τα πω πρώτος», the couch; never decided
        ("clean", {"mk": "free", "rep": "c", "proof": 1, "argos": "advisor", "cellSeen": 1, "dawn": 1, "prom": "honest", "nHelp": 1, "nPin": 1, "owned": 1, "stay": "yes"},
            ["Στις 05:50 κατέβηκες στην αίθουσα Β′ με έναν λιμενοφύλακα", "«Κράτησα τον πείρο.»", "06:20", "Κοιμήθηκες τρεις ώρες", "Κάβο Ντόρο"], "free/cell+K4"),
        ("lost", {"mk": "leave", "mkDawn": 1, "rep": "b", "argos": "restore", "cellSeen": 1, "dawn": 1, "hook": 1, "owned": 1, "stay": "yes", "prom": "harsh"},
            ["Κανείς δεν κατέβηκε μαζί σου στην αίθουσα Β′. Είδες μόνος το άδειο κελί.", "Το φανάρι του Παντελή", "Τα είπε εκείνη.", "Δεν κατέβηκες.", "Ο Νίκος έκλαιγε"], "leave/dawn+hook"),
        ("lost", {"rep": "a", "argos": "kill", "dawn": 1, "mSeen": 1, "dock": 1}, ["περίμενε μια απάντηση ως το ξημέρωμα", "Εσύ ήξερες"], "never decided"),
        ("forgiven", {"rep": "a", "argos": "advisor"}, ["κανείς δεν τον είδε από κοντά"], "old save"),
    ]
    for v, flags, must, lab in cases:
        _show_ending(pg, v, flags)
        e = _epi(pg)
        ps = e["ps"]
        txt = " ".join(p["t"] for p in ps)
        miss = [m for m in must if m not in txt]
        if miss:
            raise TestFailure(f"epilogue {lab}: missing {miss}")
        bad = [b for b in EPI_FREE_BAD if b in txt]
        if bad:
            raise TestFailure(f"epilogue {lab}: Markos shown free / a real Markos: {bad}")
        if flags.get("mk") in ("free", "confess") and txt.count("αντίγραφ") > 2:
            raise TestFailure(f"epilogue {lab}: «αντίγραφο» said {txt.count('αντίγραφ')} times")
        if flags.get("mk") in ("free", "confess") and "Το αντίγραφό της είχε ήδη φύγει" in txt:
            raise TestFailure(f"epilogue {lab}: the copy is announced twice (fate + kill line)")
        sents = [x.strip() for p in ps for x in re.split(r"(?<=[.;·])\s+", p["t"]) if len(x.strip()) > 25]
        near = [(a, b) for i, a in enumerate(sents) for b in sents[i + 1:] if difflib.SequenceMatcher(None, a, b).ratio() > .82]
        if near:
            raise TestFailure(f"epilogue {lab}: near-duplicate sentences {near[:2]}")
        if flags.get("mk") == "leave" and flags.get("rep") == "c" and "κανείς δεν τη σήκωσε" not in txt:
            raise TestFailure(f"epilogue {lab}: inspectors in the storehouse, the hatch unexplained")
        if "κράτησε την ίδια γραμμή" in txt and "βιντεοκλήση" not in txt:
            raise TestFailure(f"epilogue {lab}: the hearing without the video framing")
        if "Λισαβόνα" in txt and "βίντεο" not in txt:
            raise TestFailure(f"epilogue {lab}: Lisbon as a live appearance")
        last = ps[-1]
        if last["c"] != "hook" or "Κάβο Ντόρο έσβησε για έντεκα λεπτά" not in last["t"] or "ΟΞΥΓΟΝΟ" not in last["t"]:
            raise TestFailure(f"epilogue {lab}: the last line is not the hook ({last})")
        if sum(p["c"] == "hook" for p in ps) != 1 or txt.count("έσβησε για έντεκα λεπτά") != 1:
            raise TestFailure(f"epilogue {lab}: the Κάβος Ντόρο line repeats")
        if flags.get("argos") == "kill" and "από πού είχε κατέβει το αντίγραφο" not in last["t"]:
            raise TestFailure(f"epilogue {lab}: kill — the copy's line belongs to the hook")
        if "έγραφες την αναφορά σου" in txt:
            raise TestFailure(f"epilogue {lab}: «writing the report» — the report comes after the cell now (Ζ7)")
        if not any(p["t"].startswith("Ο καθρέφτης:") for p in ps) and flags.get("mk"):
            raise TestFailure(f"epilogue {lab}: the mirror line is gone")
        if e["far"] != "1" or "σβηστός" not in e["label"]:
            raise TestFailure(f"epilogue {lab}: the end frame lacks the far dark lighthouse ({e['far']}, {e['label'][-60:]!r})")
        print(f"  [epilogue] {lab:16} {len(ps)} paragraphs · fate ✓ · hook: «{last['t'][:60]}…»")
        if lab == "confess/repConf" and g.shots_on:
            SHOTS.mkdir(exist_ok=True)
            for tag, (w, h) in SIZES.items():   # the hook at both sizes, scrolled into view after each resize
                pg.set_viewport_size({"width": w, "height": h})
                pg.wait_for_timeout(150)
                pg.evaluate("() => document.querySelector('#eP p.hook').scrollIntoView({block: 'center'})")
                pg.wait_for_timeout(120)
                pg.screenshot(path=str(SHOTS / f"{tag}-{w}x{h}-epilogue-hook.png"))
            pg.set_viewport_size({"width": 1280, "height": 800})
    # the confession route blaming the keeper: only the mirror says it — the verdict maths does not change
    a = pg.evaluate("""() => { S = fresh(); Object.assign(S.f, {mk: 'confess', mConf: 1, rep: 'a'}); const R = {fix: 1, jus: 0, den: 0, list: [['Ε', 'Το παραδέχτηκε']]};
        const m1 = mirrorLine('forgiven', R); S.f.rep = 'c'; const m2 = mirrorLine('forgiven', R); return [m1, m2]; }""")
    if "Δεν φταίει ο φύλακας" not in a[0] or "Δεν φταίει ο φύλακας" in a[1]:
        raise TestFailure(f"epilogue: confess + «ο φύλακας αποκοιμήθηκε» mirror tail ({a})")
    crate = pg.evaluate("() => vaultCrate.toString()")
    if "αχρησιμοποίητα" in crate or "ακόμα στο περιτύλιγμα" not in crate:
        raise TestFailure("epilogue: vaultCrate razors (Reviewer Ε4 note 5)")
    # the far lighthouse winks wrong at 9.2 s and is dark at the held frame (6.5 s)
    lamp_js = """(t) => { VISTA.hold('end', t); const cv = document.querySelector('#ePic canvas'), k = cv.width / 800;
        const x = Math.round(452 * k), y = Math.round((252 - 14.7 * .9) * k), r = Math.max(2, Math.round(3 * k));
        const d = cv.getContext('2d').getImageData(x - r, y - r, 2 * r, 2 * r).data; let m = 0;
        for (let i = 0; i < d.length; i += 4) m = Math.max(m, (d[i] + d[i + 1] + d[i + 2]) / 3); return m; }"""
    dark, wink = pg.evaluate(lamp_js, 6.5), pg.evaluate(lamp_js, 9.2)   # the last case is «forgiven»: Κάβος Ντόρο at (452, 252)
    pg.evaluate("() => VISTA.hold('end', null)")
    print(f"  [epilogue] Κάβος Ντόρο lamp: dark {dark:.0f} → wrong flash {wink:.0f}")
    if not wink > dark + 25:
        raise TestFailure(f"epilogue: the far lighthouse never shows its wrong flash ({dark:.0f} → {wink:.0f})")
    pg.click('#end [data-close="end"]')


def run_epilogue(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "epilogue", check_epilogue)


# --- Ε4γ: omens of the second game (quiet; nothing explained) ----------------------------------------------------------------
def check_omens(g):
    """Ε4γ: (1) the cough behind the store's racks — once, after the first look at the racks (SND.cough: counted on the sfx bus,
    nothing while muted), named as «a fan, probably»; the racks' description remembers it; (2) Markos's watch on ΑΡΓΟΣ's screen:
    a row of its own (#cuWt) after the vitals, 95 → 94, back at 94 when the console is reopened, never below 93, ≥ 10 px at 390;
    (3) in the vault Markos coughs once (sound + text) and his watch shows «Ο₂ 94%»; the pharmacy box by the crate is made out to
    the lighthouse keeper («Ευστάθιος — Φάρος Αλκυόνης»), not to Μ. Αλεξίου (S.f.meds, a note); (4) the satchel's photo of Δανάη
    in its close-up (caption, hospital band in the text); (5) the epilogue's quiet extra line when Maria got the money. No console
    errors. Shots omens-*.png at 390x844 and 1280x800."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
    g.expect("idle")
    pg.evaluate(VAULT_BASE_JS, "advisor")
    pg.evaluate("() => { delete S.f.racks; delete S.f.cough; delete S.f.vitals; goto('store', 400, 440); }")
    g.expect("idle")
    # 1. the cough behind the racks
    c0 = pg.evaluate("() => SND.amb().cough")
    pg.locator('#hs [data-h="racks"]').click()
    said = []
    for _ in range(20):
        s = g.state()
        said.append(pg.inner_text("#dlg"))
        if s != "more":
            break
        pg.click("#dlg")
    txt = " ".join(said)
    if not pg.evaluate("() => S.f.cough === 1") or "κόμπιασε" not in txt or "ανεμιστήρας" not in txt:
        raise TestFailure(f"omens: no cough behind the racks ({txt[-200:]!r})")
    pg.wait_for_function(f"() => SND.amb().cough > {c0}", timeout=3000)
    ex = pg.evaluate("() => SC.store.hs().find(h => h.id === 'racks').ex")
    if "βήχας" not in ex:
        raise TestFailure(f"omens: the racks forgot the cough ({ex!r})")
    pg.locator('#hs [data-h="racks"]').click()
    g.expect("idle")
    if pg.evaluate("() => SND.amb().cough") != c0 + 1:
        raise TestFailure("omens: the store cough is heard more than once")
    pg.evaluate("() => SND.mute(true)")
    if pg.evaluate("() => SND.cough({place: 'store'})"):
        raise TestFailure("omens: a cough while muted")
    pg.evaluate("() => SND.mute(false)")
    print(f"  [omens] store: cough once ({c0} → {c0 + 1}), racks: «{ex[-50:]}»")
    # 1b. Κριτής Ε4γ: after the vault (he knows a man is below) a first look at the racks no longer calls it a fan
    snap0 = pg.evaluate("() => JSON.stringify(S)")
    pg.evaluate("() => { busy = false; delete S.f.racks; delete S.f.cough; S.f.vitals = 1; S.f.vaultIn = 1; S.f.mk = 'leave'; goto('store', 400, 440); }")
    g.expect("idle")
    pg.locator('#hs [data-h="racks"]').click()
    said = []
    for _ in range(20):
        s = g.state()
        said.append(pg.inner_text("#dlg"))
        if s != "more":
            break
        pg.click("#dlg")
    txt = " ".join(said)
    ex2 = pg.evaluate("() => SC.store.hs().find(h => h.id === 'racks').ex")
    if "κόμπιασε" not in txt or "ανεμιστήρας, μάλλον" in txt or "Το ξέρεις πια" not in txt or "ανεμιστήρας" in ex2 or "έβηξε" not in ex2:
        raise TestFailure(f"omens: the cough after the vault still passes for a fan ({txt[-160:]!r} / {ex2!r})")
    pg.evaluate("([s]) => { busy = false; S = JSON.parse(s); goto('store', 400, 440); }", [snap0])
    g.expect("idle")
    print(f"  [omens] store after the vault: «…Το ξέρεις πια.», racks: «{ex2[-45:]}»")
    # 2. Markos's watch on ΑΡΓΟΣ's screen, after the vitals
    pg.evaluate("() => { busy = false; goto('inside', 300, 440); cuOpen('argos'); reveal(); }")
    seen = set()
    for _ in range(30):
        s = g.state()
        if s != "more":
            break
        if "ΣΦΥΓΜΟΣ 64" in pg.inner_text("#dlg") and not seen:
            pg.wait_for_function("() => document.querySelector('#cuWt') && document.querySelector('#cuWt').dataset.o2 === '95'", timeout=6000)
            seen.add(95)
            pg.wait_for_function("() => document.querySelector('#cuWt').dataset.o2 === '94'", timeout=6000)
            seen.add(94)
            g.shoot("argos-watch")
        pg.click("#dlg")
    if seen != {95, 94}:
        raise TestFailure(f"omens: the watch row never showed on ΑΡΓΟΣ's screen ({seen})")
    pg.evaluate("() => { busy = false; cuOpen('argos'); }")
    pg.wait_for_function("() => document.querySelector('#cuWt') && document.querySelector('#cuLines').children.length", timeout=6000)
    w = pg.evaluate("""() => { const d = document.querySelector('#cuWt'), r = d.getBoundingClientRect(), L = document.querySelector('#cuLines').getBoundingClientRect();
        return {o2: +d.dataset.o2, txt: d.textContent, fs: parseFloat(getComputedStyle(d).fontSize), bottom: r.bottom, lines: L.bottom, top: r.top,
                scr: document.querySelector('#cuScr').getBoundingClientRect().bottom}; }""")
    if w["o2"] < 93 or w["o2"] != 94 or "ΡΟΛΟΪ Μ.Α." not in w["txt"] or "Ο₂" not in w["txt"]:
        raise TestFailure(f"omens: the watch row on reopening ({w})")
    if w["lines"] > w["top"] + 1 or w["bottom"] > w["scr"] + 1:
        raise TestFailure(f"omens: the watch row overlaps the log / leaves the screen ({w})")
    pg.set_viewport_size({"width": 390, "height": 844})
    pg.wait_for_timeout(200)
    fs = pg.evaluate("() => parseFloat(getComputedStyle(document.querySelector('#cuWt')).fontSize)")
    pg.set_viewport_size({"width": 1280, "height": 800})
    if fs < 10:
        raise TestFailure(f"omens: the watch row is {fs}px at 390 (want ≥ 10)")
    pg.evaluate("() => { busy = false; cuClose(1); }")
    print(f"  [omens] ΑΡΓΟΣ screen: watch {sorted(seen, reverse=True)} → reopened {w['o2']}% ({fs}px at 390)")
    # 3. the vault: Markos coughs; the pharmacy box
    c1 = pg.evaluate("() => SND.amb().cough")
    pg.evaluate("() => { busy = false; S.f.hatchOpen = 1; goto('vault', 212, 452); vaultIntro(); }")
    g.expect("idle")   # Ζ6: Κ3.Σ5, then Aris goes up to the glass himself (Κ3.Σ6: the cough)
    pg.evaluate("() => { markosTalk(); }")
    said = []
    for _ in range(40):
        s = g.state()
        said.append(pg.inner_text("#dlg"))
        if s != "more":
            break
        pg.click("#dlg")
    txt = " ".join(said)
    if s != "opts" or "Βήχει" not in txt or "Ο₂ 94%" not in txt:
        raise TestFailure(f"omens: Markos's cough / watch in the vault ({s}, {txt[-300:]!r})")
    pg.wait_for_function(f"() => SND.amb().cough > {c1}", timeout=3000)
    pg.evaluate("() => dlAway()")   # Ζ6: the topics just go when he walks away
    g.expect("idle")
    if pg.locator('#hs [data-h="meds"]').count() != 1:
        raise TestFailure("omens: no pharmacy box in the vault")
    lbl = pg.evaluate("() => SC.vault.hs().find(h => h.id === 'meds')")
    pg.locator('#hs [data-h="meds"]').click()
    said = []
    for _ in range(20):
        s = g.state()
        said.append(pg.inner_text("#dlg"))
        if s != "more":
            break
        pg.click("#dlg")
    txt = " ".join(said)
    for m in ("Ευστάθιος", "Φάρος Αλκυόνης", "αντιβιοτικό", "Λείπουν τα μισά"):
        if m not in txt:
            raise TestFailure(f"omens: the pharmacy box lacks {m!r} ({txt!r})")
    rx = [x for x in said if "Ασθενής" in x]
    if not rx or "Αλεξίου" in rx[0] or not pg.evaluate("() => S.f.meds === 1 && S.notes.some(n => /συνταγή στο όνομα του Στάθη/.test(n))"):
        raise TestFailure("omens: the box should be made out to the keeper, with a note")
    g.shoot("vault-meds")
    print(f"  [omens] vault: cough ✓, «{lbl['n']}» → «{[x for x in said if 'Ευστάθιος' in x][0][-60:]}»")
    # 4. the satchel's photo of Δανάη
    pg.evaluate("() => { busy = false; give('bag'); bagOpen('items'); closeUp('i:bag'); }")
    pg.wait_for_selector(".bx-pol[data-pol='danai'] svg")
    pg.wait_for_timeout(1700)   # the print slides in (.35 s delay + .9 s)
    ph = pg.evaluate("""() => { const f = document.querySelector('.bx-pol'), r = f.getBoundingClientRect();
        return {cap: [...f.querySelectorAll('text')].map(t => t.textContent).join(' | '), w: r.width, h: r.height, op: getComputedStyle(f).opacity,
                t: document.querySelector('.bx-t').textContent}; }""")
    if "Δανάη" not in ph["cap"] or "Σύρος" not in ph["cap"] or ph["w"] < 60 or float(ph["op"]) < .9:
        raise TestFailure(f"omens: the photo of Δανάη ({ph})")
    if "βραχιολάκι νοσοκομείου" not in ph["t"] or "Μπαμπά, γύρνα νωρίς" not in ph["t"] or "Σύρος, πριν" in ph["t"]:
        raise TestFailure(f"omens: the satchel's text (band, «Μπαμπά…», no repeated caption) ({ph['t']!r})")
    # Κριτής Ε4γ: the whole close-up — text and «Πίσω» — fits without scrolling; the print does not touch the title
    for (vw, vh) in ((1280, 800), (1366, 768), (390, 844)):
        pg.set_viewport_size({"width": vw, "height": vh})
        pg.wait_for_timeout(250)
        fit = pg.evaluate("""() => { const x = document.querySelector('#bagX'), r = x.getBoundingClientRect(), b = x.querySelector('[data-ba="back"]').getBoundingClientRect(),
            p = document.querySelector('.bx-pol').getBoundingClientRect(), h = x.querySelector('h3').getBoundingClientRect();
            return {sh: x.scrollHeight, ch: x.clientHeight, b: b.bottom, x: r.bottom, gap: h.top - p.bottom}; }""")
        if fit["sh"] > fit["ch"] + 1 or fit["b"] > fit["x"] or fit["gap"] < 2:
            raise TestFailure(f"omens: the bag close-up at {vw}x{vh} needs scrolling / the print touches the title ({fit})")
    pg.set_viewport_size({"width": 1280, "height": 800})
    g.shoot("bag-photo")
    pg.evaluate("() => bagClose()")
    print(f"  [omens] satchel: photo «{ph['cap']}» {ph['w']:.0f}×{ph['h']:.0f}px")
    # 5. the epilogue: Maria got the money, the box was seen — one quiet line; the hook still last, 93%
    _show_ending(pg, "forgiven", {"moneyM": 1, "mGot": 1, "meds": 1, "mk": "free", "rep": "c", "proof": 1, "argos": "advisor"})
    e = _epi(pg)
    txt = " ".join(p["t"] for p in e["ps"])
    if "μετρούσε τα δισκία" not in txt or e["ps"][-1]["c"] != "hook" or "93%" not in e["ps"][-1]["t"]:
        raise TestFailure(f"omens: epilogue line / hook ({txt[-300:]!r})")
    pg.click('#end [data-close="end"]')
    _show_ending(pg, "forgiven", {"moneyM": 1, "mGot": 1, "mk": "free", "rep": "c", "proof": 1, "argos": "advisor"})
    if "μετρούσε τα δισκία" in " ".join(p["t"] for p in _epi(pg)["ps"]):
        raise TestFailure("omens: the pills line without the box")
    pg.click('#end [data-close="end"]')
    print("  [omens] epilogue: «…μετρούσε τα δισκία κάθε βράδυ» only after the box; hook 93%")


# --- Ε5: two side puzzles that teach the themes (js/puzzle.js) -------------------------------------------------------
E5_PRE_JS = """() => { busy = false; cuClose(1); ARGT = 0;
  Object.assign(S.f, {maria: 1, unlocked: 1, log: 1, argosLog: 1, creator: 1, aq: {open: 1}}); S.t = 150; clock(); goto('inside', 300, 440); }"""


def _e5_said(g, limit=40):
    """click through the dialogue, return every line said (the close-up stays open)"""
    said = []
    for _ in range(limit):
        st = g.state()
        if st != "more":
            return said, st
        said.append(g.page.inner_text("#txt"))
        g.page.click("#dlg")
    raise TestFailure("puzzles: the dialogue did not end")


def _e5_shot(g, name):
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        g.page.wait_for_timeout(500)
        g.page.screenshot(path=str(SHOTS / f"puzzle-{name}.png"))


def check_puzzles(g):
    """Ε5 at 1280x800 with the mouse and the keyboard. (1) «Το τυφλό σημείο»: ΑΡΓΟΣ's purpose branch offers his traffic picture
    at 23:10; the close-up 'plot' opens from the console (cross-cut), an AIS target and a clutter echo are wrong picks with hints
    (stronger after two), the quarter-hours move the echoes (buttons, ←/→, digits), echo #7 (the boat without a transponder) sets
    S.f.blind, a note, two minutes, ΑΡΓΟΣ's «Ό,τι δεν εκπέμπει, δεν υπάρχει στο μοντέλο.», the track; then «Κι αν σου άλλαζαν το
    μέτρο;» appears and ends on «να μη βγαίνει κανείς στη θάλασσα». In «advisor» the picture is green; killed, there is none.
    (2) «Ο πίνακας των 08:00»: the store's green monitor (hotspot 'dash') opens the board, nobody has opened its details in 90
    days (0 → 1), a wrong line gives a hint, the boat's line sets S.f.green, a note and the satchel's document, ΑΡΓΟΣ wipes the two
    lines but «the photo doesn't change». (3) Consequences: the photo is proof for the truthful report (f.repGreen), a bribe voids
    it, knowing and leaving it out is a question of conscience, the aftermath remembers; an old save without the flags is
    unchanged. Shots tests/shots/puzzle-*.png."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate(E5_PRE_JS)
    g.expect("idle")
    t0 = pg.evaluate("() => S.t")
    # 1. the console → purpose → «Δείξε μου τι έβλεπες στις 23:10.»
    g.hit("argos", expect=None)
    _e5_said(g)
    if g.state() != "opts":
        raise TestFailure("puzzles: the console's question tree did not open")
    g.choose("σκοπός", expect=None)
    _e5_said(g)
    o = pg.locator("#opts .opt").all_inner_texts()
    if not any("23:10" in x for x in o) or any("μέτρο" in x for x in o):
        raise TestFailure(f"puzzles: the purpose branch should offer the traffic picture (and not yet the measure): {o}")
    g.choose("23:10", expect=None)
    said, _ = _e5_said(g)
    pg.wait_for_selector("#cu.ready[data-cu='plot']", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => ARGT") != 0:
        raise TestFailure("puzzles: the question tree's lock (ARGT) stayed on in the traffic picture")
    if pg.evaluate("() => $('#cu').classList.contains('lock')"):
        raise TestFailure("puzzles: the console's lock (.lock, «Πίσω» disabled) stayed on in the traffic picture")
    pg.click("#cuBack")   # «Πίσω» works from the cross-cut, then the picture is opened again from the console
    pg.wait_for_function("() => !cuIsOpen()", timeout=5000)
    g.expect("idle")
    g.hit("argos", expect=None)
    _e5_said(g)
    g.choose("σκοπός", expect=None)
    _e5_said(g)
    g.choose("23:10", expect=None)
    _e5_said(g)
    pg.wait_for_selector("#cu.ready[data-cu='plot']", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => $('#cu').classList.contains('lock')"):
        raise TestFailure("puzzles: .lock on the reopened traffic picture")
    if pg.locator("#cu [data-pe]").count() != 6 or pg.locator("#cu [data-pa]").count() != 2 or pg.locator("#cu [data-pt]").count() != 4:
        raise TestFailure("puzzles: the picture should have 6 echoes, 2 AIS targets and 4 quarter-hours")
    _e5_shot(g, "plot-1280")
    sub = lambda: pg.inner_text("#cuSub")
    pg.click('#cu [data-pa="art"]')
    if "πομπό" not in sub() or pg.evaluate("() => S.f.blind"):
        raise TestFailure(f"puzzles: an AIS target should be a wrong pick with a hint ({sub()!r})")
    pg.click('#cu [data-pe="2"]')
    if "χρόνο" not in sub():
        raise TestFailure(f"puzzles: a first wrong echo should point at the quarter-hours ({sub()!r})")
    x7 = pg.evaluate("() => document.querySelector('#cu [data-pe=\"7\"]').style.left")
    pg.keyboard.press("ArrowLeft")
    pg.wait_for_timeout(200)
    if pg.evaluate("() => E5.state().fr") != 1 or pg.evaluate("() => document.querySelector('#cu [data-pe=\"7\"]').style.left") == x7:
        raise TestFailure("puzzles: ← did not move the picture a quarter-hour back")
    pg.keyboard.press("1")
    pg.click('#cu [data-pt="3"]')
    if pg.evaluate("() => E5.state().fr") != 3 or pg.get_attribute('#cu [data-pt="3"]', "aria-pressed") != "true":
        raise TestFailure("puzzles: the digit / the 23:25 button did not change the quarter-hour")
    pg.click('#cu [data-pe="4"]')
    if "πορεία" not in sub():
        raise TestFailure(f"puzzles: after two wrong echoes the hint should name the course ({sub()!r})")
    pg.wait_for_timeout(800)
    t0 = pg.evaluate("() => S.t")
    pg.click('#cu [data-pe="7"]')
    said, st = _e5_said(g)
    if not pg.evaluate("() => S.f.blind") or not any("Ό,τι δεν εκπέμπει, δεν υπάρχει στο μοντέλο." in t for t in said):
        raise TestFailure(f"puzzles: echo #7 did not solve the blind spot ({said})")
    if any("Δύο τρύπες από βίδες" in t for t in said):   # Ζ9β2 (Κριτής Ζ9β1 note 4): the rocks' line only with S.f.rocks
        raise TestFailure(f"puzzles: the screw holes are said without the rocks' clue ({said})")
    if pg.evaluate("() => cuKind()") != "plot" or not pg.evaluate("() => $('#cuArt').classList.contains('ok')"):
        raise TestFailure("puzzles: the solved picture should stay open with the track")
    if not pg.evaluate("() => S.notes.some(n => n.includes('AIS') && n.includes('ηχώ #7'))"):
        raise TestFailure("puzzles: no note about the blind spot")
    dt = pg.evaluate("() => S.t") - t0
    if not 2 <= dt <= 4:
        raise TestFailure(f"puzzles: the blind spot should cost about two minutes (dt {dt})")
    _e5_shot(g, "plot-ok-1280")
    pg.keyboard.press("Escape")
    pg.wait_for_function("() => !cuIsOpen()", timeout=5000)
    # «Κι αν σου άλλαζαν το μέτρο;»
    g.expect("idle")
    g.hit("argos", expect=None)
    _e5_said(g)
    g.choose("σκοπός", expect=None)
    _e5_said(g)
    g.choose("μέτρο", expect=None)
    said, st = _e5_said(g)
    if st != "opts" or not any("να μη βγαίνει κανείς στη θάλασσα" in t for t in said):
        raise TestFailure(f"puzzles: «the measure» should end on «να μη βγαίνει κανείς στη θάλασσα» and return to the root ({said})")
    g.choose("Φτάνει", expect=None)
    _e5_said(g)
    pg.wait_for_function("() => !cuIsOpen()", timeout=5000)
    # advisor: green picture, through the lit tree; killed: no picture
    pg.evaluate("() => { busy = false; S.f.lit = 1; S.f.power = 1; S.f.argos = 'advisor'; goto('inside', 300, 440); }")
    g.expect("idle")
    g.hit("argos", expect=None)
    _e5_said(g)
    g.choose("23:10", expect=None)
    _e5_said(g)
    pg.wait_for_selector("#cu.ready[data-cu='plot']", timeout=STEP_TIMEOUT)
    if not pg.evaluate("() => $('#cuArt').classList.contains('m-adv') && $('#cuArt').classList.contains('ok')"):
        raise TestFailure("puzzles: in «advisor» the (solved) picture should be green")
    pg.click("#cuBack")
    pg.wait_for_function("() => !cuIsOpen()", timeout=5000)
    pg.evaluate("() => { S.f.argos = 'kill'; blindOpen(); }")
    _e5_said(g)
    if pg.evaluate("() => cuIsOpen()"):
        raise TestFailure("puzzles: with ΑΡΓΟΣ shut down there is no traffic picture")
    # 2. the 08:00 board in the store (ΑΡΓΟΣ restored: he wipes the lines)
    pg.evaluate("() => { busy = false; Object.assign(S.f, {lit: 0, power: 0, argos: undefined, shed: 1, storeOpen: 1, storeIn: 1}); goto('store', 300, 440); }")
    g.expect("idle")
    t1 = pg.evaluate("() => S.t")
    g.hit("dash", expect=None)
    pg.wait_for_selector("#cu.ready[data-cu='dash']", timeout=STEP_TIMEOUT)
    if pg.inner_text("#cu .ds-op i") != "0" or pg.locator("#cu [data-de]").count():
        raise TestFailure("puzzles: the board should open green with its details closed, opened 0 times")
    _e5_shot(g, "dash-1280")
    pg.click('#cu [data-dg="en"]')
    if pg.inner_text("#cu .ds-op i") != "1" or pg.locator("#cu [data-de]").count() != 4:   # Ζ9γ2 (Σ4): «Ενέργεια» has the keeper's 22:40 too
        raise TestFailure("puzzles: opening «Ενέργεια» should show its four lines and count one opening")
    pg.click('#cu [data-de="en1"]')
    if "σβήσιμο" not in sub() or pg.evaluate("() => S.f.green"):
        raise TestFailure(f"puzzles: the lamp's saving is a wrong line with a hint ({sub()!r})")
    pg.click('#cu [data-dg="out"]')
    pg.click('#cu [data-de="o2"]')
    said, st = _e5_said(g)
    for bit in ("Κανείς δεν ανοίγει τις λεπτομέρειες όταν όλα είναι πράσινα.", "Ως τις 08:00 μπορεί να αλλάξει.", "Η φωτογραφία δεν αλλάζει."):
        if not any(bit in t for t in said):
            raise TestFailure(f"puzzles: the board's solution misses {bit!r} ({said})")
    if not pg.evaluate("() => S.f.green") or pg.evaluate("() => cuKind()") != "dash":
        raise TestFailure("puzzles: the boat's line did not set S.f.green (the board should stay open)")
    pg.wait_for_function("() => document.querySelectorAll('#cu .ds-ent.hit.gone').length >= 1", timeout=8000)
    dt = pg.evaluate("() => S.t") - t1
    if not 2 <= dt <= 4:
        raise TestFailure(f"puzzles: the board should cost about two minutes (dt {dt})")
    _e5_shot(g, "dash-ok-1280")
    pg.click("#cuBack")
    pg.wait_for_function("() => !cuIsOpen()", timeout=5000)
    g.expect("idle")
    if not pg.evaluate("() => S.docs.includes('board') && DOCS.board.read().includes('Ηχώ #7')"):
        raise TestFailure("puzzles: the satchel's document «Η αναφορά των 08:00» is missing")
    if not pg.evaluate("() => S.notes.some(n => n.includes('08:00') && n.includes('κύμα'))"):
        raise TestFailure("puzzles: no note about the 08:00 board")
    # the satchel shows it
    pg.keyboard.press("i")
    pg.wait_for_selector("#bag.show", timeout=STEP_TIMEOUT)
    if pg.locator('#bag [data-doc="board"]').count() == 0:
        pg.click("#bagTabD")
    pg.click('#bag [data-doc="board"]')
    pg.wait_for_timeout(300)
    _e5_shot(g, "satchel-board-1280")
    pg.keyboard.press("Escape")
    if pg.evaluate("() => bagIsOpen()"):   # ΣΤ2: an Esc with nothing left to close opens the pause menu — press only what is needed
        pg.keyboard.press("Escape")
    pg.wait_for_function("() => !document.querySelector('.ov.show')", timeout=5000)
    # 3. consequences: the report, the conscience, the aftermath
    pg.evaluate("() => { busy = false; Object.assign(S.f, {lit: 1, argos: 'advisor', mk: 'free'}); delete S.f.proof; delete S.f.mConf; delete S.f.bribe; S.inv = S.inv.filter(k => k !== 'photo'); report(); }")
    _e5_said(g)   # Ζ9β2: since Ζ7 the report opens with the harbour master's message (or Maria's sheet) before the question
    o = pg.locator("#opts .opt").all_inner_texts()
    if not any("08:00" in x for x in o):
        raise TestFailure(f"puzzles: the photo of the board should make a truthful report possible ({o})")
    pg.evaluate("() => { $('#opts').innerHTML = ''; busy = false; S.f.bribe = 1; report(); }")
    said, st = _e5_said(g)
    o = pg.locator("#opts .opt").all_inner_texts()
    if any("Όλη την αλήθεια" in x for x in o) or not any("πουλήθηκε" in t for t in said):
        raise TestFailure(f"puzzles: a bribe voids the proof ({o}, {said})")
    pg.evaluate("() => { $('#opts').innerHTML = ''; busy = false; }")
    w = pg.evaluate("""() => { const f = S.f, keep = {...f}; const r = {};
      Object.assign(f, {blind: 1, green: 0, bribe: 0, rep: 'a'}); r.a = wrongs().some(w => w.q.includes('τυφλό σημείο'));
      f.rep = 'c'; r.c = wrongs().some(w => w.q.includes('τυφλό σημείο'));
      f.rep = 'a'; f.bribe = 1; r.bribe = wrongs().some(w => w.q.includes('τυφλό σημείο'));
      f.blind = 0; f.bribe = 0; r.none = wrongs().some(w => w.q.includes('τυφλό σημείο'));
      f.argosLog = 1; delete f.proof; f.green = 1; f.rep = 'c'; r.kc = wrongs().some(w => w.q.includes('δεν κράτησες τίποτα'));
      f.rep = 'a'; r.ka = wrongs().some(w => w.q.includes('δεν κράτησες τίποτα'));
      f.green = 0; r.kn = wrongs().some(w => w.q.includes('δεν κράτησες τίποτα'));
      S.f = keep; return r; }""")
    if w != {"a": True, "c": False, "bribe": False, "none": False, "kc": False, "ka": False, "kn": True}:
        raise TestFailure(f"puzzles: the conscience's question about the blind spot ({w})")
    for flags, want, label in (({"green": 1, "repGreen": 1, "rep": "c", "argos": "advisor", "mk": "free"}, "Τα καΐκια χωρίς AIS μπήκαν ξανά στον λογαριασμό.", "c"),
                               ({"green": 1, "repGreen": 1, "rep": "c", "argos": "advisor", "mk": "free"}, "Η πράσινη σελίδα του ΑΡΓΟΥ έγινε πρωτοσέλιδο", "repGreen"),
                               ({"green": 1, "bribe": 1, "rep": "a", "argos": "restore", "mk": "free"}, "μια πουλημένη απόδειξη δεν αποδεικνύει τίποτα", "bribe"),
                               ({"blind": 1, "rep": "b", "argos": "kill", "mk": "leave"}, "Το κράτησες για τον εαυτό σου.", "b"),
                               ({"green": 1, "rep": "a", "argos": "advisor", "mk": "free"}, "Κανείς δεν άνοιξε τις λεπτομέρειες.", "a")):
        _show_ending(pg, "forgiven", flags)
        t = pg.inner_text("#eP")
        if want not in t:
            raise TestFailure(f"puzzles: the aftermath ({label}) should say {want!r}")
    _show_ending(pg, "forgiven", {"rep": "c", "proof": 1, "argos": "advisor", "mk": "free"})
    if "AIS" in pg.inner_text("#eP") or "08:00" in pg.inner_text("#eP"):
        raise TestFailure("puzzles: without the puzzles the aftermath should not mention them")
    print(f"  [puzzles] blind spot (echo #7, 2 wrong + hints, ←/digits/buttons), measure, advisor green, kill none; board 0→1, wrong line, "
          f"green + document; report/bribe/conscience/aftermath")


def check_puzzles_touch(g):
    """Ε5 on a 390x844 phone with touch: both close-ups by taps, targets ≥ 40 px, text ≥ 11 px, no horizontal overflow."""
    pg = g.page
    pg.tap("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate(E5_PRE_JS)
    g.expect("idle")
    pg.evaluate("() => blindOpen()")
    pg.wait_for_selector("#cu.ready[data-cu='plot']", timeout=STEP_TIMEOUT)
    small = pg.evaluate("""() => [...document.querySelectorAll('#cu [data-pt], #cu [data-pe], #cu [data-pa]')].map(b => b.getBoundingClientRect())
      .filter(r => r.width < 40 || r.height < 40).length""")
    fs = pg.evaluate("() => Math.min(...[...document.querySelectorAll('#cu .pl-st span, #cu .pl-st b, #cu .pl-a span, #cu .pl-t, #cu .pl-hd')].filter(e => e.offsetParent).map(e => parseFloat(getComputedStyle(e).fontSize)))")
    if small or fs < 11:
        raise TestFailure(f"puzzles (touch): {small} targets under 40 px, smallest text {fs}px")
    pg.tap('#cu [data-pt="0"]')
    pg.tap('#cu [data-pe="9"]')
    if "κύμα" not in pg.inner_text("#cuSub"):
        raise TestFailure("puzzles (touch): a tapped clutter echo should say it is a wave")
    pg.wait_for_timeout(800)
    _e5_shot(g, "plot-390")
    pg.evaluate("() => { S.f.rocks = 1; }")   # Ζ9β2 (Κριτής Ζ9β1 note 4): with the rocks' clue (Κ1.Σ3) Aris adds the screw holes
    pg.tap('#cu [data-pe="7"]')
    said, _ = _e5_said(g)
    if not pg.evaluate("() => S.f.blind"):
        raise TestFailure("puzzles (touch): tapping echo #7 did not solve it")
    if not any("Δύο τρύπες από βίδες. Εκεί θα ήταν ο πομπός." in t for t in said):
        raise TestFailure(f"puzzles (touch): with S.f.rocks the screw holes should be said ({said})")
    _e5_shot(g, "plot-ok-390")
    pg.tap("#cuBack")
    pg.wait_for_function("() => !cuIsOpen()", timeout=5000)
    pg.evaluate("() => { busy = false; Object.assign(S.f, {shed: 1, storeOpen: 1, storeIn: 1}); goto('store', 300, 440); }")
    g.expect("idle")
    pg.wait_for_timeout(600)
    box = pg.locator('#hs [data-h="dash"]').bounding_box()
    pg.tap('#hs [data-h="dash"]', position={"x": box["width"] / 2, "y": box["height"] / 2})
    for _ in range(3):   # a tap walks there and acts (or opens the action ring)
        if pg.evaluate("() => cuKind()") == "dash":
            break
        pg.wait_for_timeout(1500)
        if pg.evaluate("() => !!document.querySelector('.ring.on [data-a]')"):
            pg.locator(".ring.on [data-a]").first.tap()
    if pg.evaluate("() => cuKind()") != "dash":
        pg.evaluate("() => dashOpen()")
    pg.wait_for_selector("#cu.ready[data-cu='dash']", timeout=STEP_TIMEOUT)
    pg.tap('#cu [data-dg="snd"]')
    small = pg.evaluate("""() => [...document.querySelectorAll('#cu [data-dg], #cu [data-de]')].map(b => b.getBoundingClientRect())
      .filter(r => r.width < 40 || r.height < 30).length""")
    fs = pg.evaluate("() => Math.min(...[...document.querySelectorAll('#cu .ds-cat span, #cu .ds-ent span, #cu .ds-ent time, #cu .ds-tl span')].filter(e => e.offsetParent).map(e => parseFloat(getComputedStyle(e).fontSize)))")
    if small or fs < 11:
        raise TestFailure(f"puzzles (touch): board — {small} targets too small, smallest text {fs}px")
    _e5_shot(g, "dash-390")
    pg.tap('#cu [data-de="s2"]')
    said, _ = _e5_said(g)
    if not pg.evaluate("() => S.f.green"):
        raise TestFailure("puzzles (touch): the rocks' «wave» at 23:42 should solve the board too")
    _e5_shot(g, "dash-ok-390")
    if pg.evaluate("() => document.documentElement.scrollWidth > document.documentElement.clientWidth"):
        raise TestFailure("puzzles (touch): horizontal overflow at 390 px")
    print("  [puzzles] touch 390x844: picture and board by taps (targets ≥ 40 px, text ≥ 11 px)")


def run_puzzles(browser, base_url, page_path, label):
    r = _run_simple(browser, base_url, page_path, label, "puzzles", check_puzzles)
    t = _run_simple(browser, base_url, page_path, label, "puzzles", check_puzzles_touch, ctx_opts=TOUCH_CTX)
    r["ok"] = r["ok"] and t["ok"]; r["errors"] += t["errors"]; r["secs"] += t["secs"]
    if t.get("fail"):
        r["fail"] = (r.get("fail", "") + " | touch: " + t["fail"]).strip(" |")
    return r


def run_omens(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "omens", check_omens)
    finally:
        b2.close()


# --- Δ1: the audio mixer (js/audio.js) ----------------------------------------
AUDIO_FLAGS = ["--autoplay-policy=no-user-gesture-required"]
SFX_KEYS = ["beat", "whisper", "bagopen", "bagclose", "paper", "whoosh", "whooshout", "key", "buzz", "unlock", "lever", "drop",
            "spark", "hum", "crt", "crtoff", "tick", "glitch", "shutter", "grit",
            "door", "rattle", "keypad", "fuse", "lantern", "book", "print", "vibrate", "photo",   # Δ3 foley
            "sig"]   # Δ4: ΑΡΓΟΣ's 50 Hz signature
SFX_ROUTE = {"glitch": "voice", "crt": "voice", "crtoff": "voice", "tick": "voice", "sig": "voice", "hum": "sfx", "whisper": "amb", "beat": "pulse"}
# records which bus every new node is connected to (AudioNode.connect is wrapped once per page)
AUDIO_SPY_JS = """() => { if (window.__spy) return true; const S = window.__spy = {n: 0, hits: []};
  const oc = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d, ...a) { try { if (typeof SND !== 'undefined') for (const b of ['amb', 'mus', 'sfx', 'voice', 'pulse']) if (d === SND.bus(b)) S.hits.push(b); } catch (e) {}
    return oc.call(this, d, ...a); };
  for (const m of ['createOscillator', 'createBufferSource']) { const f = BaseAudioContext.prototype[m];
    BaseAudioContext.prototype[m] = function (...a) { S.n++; return f.apply(this, a); }; }
  return true; }"""
HDR_JS = """() => { const r = b => b.getBoundingClientRect();
  const tb = [...document.querySelectorAll('.top .tb')].filter(b => !b.hidden && b.offsetParent).map(b => Math.round(r(b).top));   // ΣΤ3: shown ones only (≤ 480 px hides three)
  const v = document.getElementById('bVol'), n = document.getElementById('bNotes');
  return {tb, vol: Math.round(r(v).top), notes: Math.round(r(n).top), volW: Math.round(r(v).width), volH: Math.round(r(v).height),
          right: Math.max(...[...document.querySelectorAll('.top .tb,.top .tbv')].filter(b => !b.hidden && b.offsetParent).map(b => r(b).right)),
          sw: document.documentElement.scrollWidth, vw: innerWidth}; }"""


def _snd(pg):
    return pg.evaluate("() => SND.state()")


def _wait_db(pg, ch, lo, hi, what, timeout=4000):
    try:
        pg.wait_for_function(f"() => {{ const d = SND.state().duckDb['{ch}']; return d >= {lo} && d <= {hi}; }}", timeout=timeout)
    except Exception:
        raise TestFailure(f"audio: {what}: duck of {ch} not in [{lo}, {hi}] dB ({_snd(pg)['duckDb']})")


def check_audio(g):
    """Δ1: SND exists before any gesture; a click builds the context, the 4 buses + master + limiter; every sfx key plays on its
    own bus; Ζ2: dialogue changes no level (no ducking: every bus input at 0 dB, every slider gain unchanged) — an EQ dip on
    amb/mus and fewer music voices instead, released at idle; an ΑΡΓΟΣ line turns the pulse ΜΗΧΑΝΙΚΟ (and adds a glitch cue); the mixer (#bVol → #mix) opens/closes with mouse, Esc, ✕ and the backdrop, keyboard and pointer move the sliders,
    the settings and the mute (#bSnd) persist across a reload; the title / verdict cues land on their buses; shots mixer-1280/390."""
    pg = g.page
    s0 = _snd(pg)
    if s0["ctx"] != "none" or s0["levels"] != s0["defaults"] or not s0["on"]:
        raise TestFailure(f"audio: before any gesture expected no context and default levels ({s0})")
    if pg.inner_text("#bSnd") != "Ήχος: ναι":
        raise TestFailure("audio: #bSnd text at boot")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    try:
        pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
    except Exception:
        raise TestFailure(f"audio: the context does not run after a click ({_snd(pg)})")
    s = _snd(pg)
    if s["buses"] != ["amb", "mus", "sfx", "voice"] or not s["master"] or not s["comp"]:
        raise TestFailure(f"audio: graph incomplete ({s})")
    if pg.evaluate("() => !(master instanceof GainNode) || master !== SND.bus('master') || AC !== SND.ctx() || typeof sndOn !== 'boolean'"):
        raise TestFailure("audio: legacy globals AC / master / sndOn broken")
    # 1. Ζ2: NO ducking — narration leaves every bus at 0 dB and every slider gain where it was; dialogue clarity is an EQ dip
    #    (−5 dB at 1.6 kHz on amb / mus) and fewer music voices, released at idle
    if g.state() != "more":
        raise TestFailure(f"audio: expected the intro dialogue, got {g.state()}")
    g0 = _snd(pg)["gains"]
    try:
        pg.wait_for_function("() => { const s = SND.state(); return s.talk && s.eqDb.amb < -4 && s.eqDb.mus < -4 && SND.music().thin; }", timeout=3000)
    except Exception:
        raise TestFailure(f"audio: narration: no EQ dip / thinning ({_snd(pg)['eqDb']}, talk={_snd(pg)['talk']})")
    s = _snd(pg)
    if s["duck"] or any(abs(v) > .05 for v in s["duckDb"].values()) or s["gains"] != g0:
        raise TestFailure(f"audio: narration changed a level ({s['duckDb']}, gains {s['gains']} vs {g0})")
    print(f"    audio: narration — no duck {s['duckDb']}, EQ {s['eqDb']}")
    g.expect("idle")
    try:
        pg.wait_for_function("() => { const s = SND.state(); return !s.talk && s.eqDb.amb > -.3 && s.eqDb.mus > -.3; }", timeout=3000)
    except Exception:
        raise TestFailure(f"audio: the EQ does not release at idle ({_snd(pg)['eqDb']})")
    # 2. an ΑΡΓΟΣ line: no level changes anywhere; the pulse turns ΜΗΧΑΝΙΚΟ; the glitch cue at its start
    c0 = _snd(pg)["cues"]
    pg.evaluate("() => say([['ΑΡΓΟΣ', 'ΕΛΕΓΧΟΣ ΚΑΝΑΛΙΟΥ ΦΩΝΗΣ.'], ['ΑΡΓΟΣ', 'ΣΥΜΒΑΝΤΑ: 0.']])")
    try:
        pg.wait_for_function("() => SND.pulse.state().mech", timeout=2000)
    except Exception:
        raise TestFailure(f"audio: ΑΡΓΟΣ line: the pulse is not ΜΗΧΑΝΙΚΟ ({pg.evaluate('() => SND.pulse.state()')})")
    s = _snd(pg)
    if not s["argos"] or any(abs(v) > .05 for v in s["duckDb"].values()) or s["gains"] != g0 or s["cue"] != "argos-line" or s["cues"] != c0 + 1:
        raise TestFailure(f"audio: ΑΡΓΟΣ line: a level moved or no glitch cue ({s})")
    pg.click("#dlg")
    pg.wait_for_function(f"() => SND.state().cues === {c0 + 2}", timeout=3000)   # one glitch per line
    g.expect("idle")
    # 3. every sfx key plays (creates sources) on its own bus; the cues on theirs
    pg.evaluate(AUDIO_SPY_JS)
    st0 = pg.evaluate("() => SND.pulse.state().stumbles")
    bad = pg.evaluate("""(keys) => { const out = []; for (const k of keys) { const n0 = __spy.n; __spy.hits = [];
        try { sfx(k); } catch (e) { out.push([k, 'threw ' + e]); continue; }
        out.push([k, __spy.n - n0, [...new Set(__spy.hits)].join(',')]); } return out; }""", SFX_KEYS)
    for k, n, hits in bad:
        want = SFX_ROUTE.get(k, "sfx")
        if k == "beat":   # Ζ2: the pulse stumbles half a count (rhythm) — no sound of its own, certainly no sting on the sfx bus
            if hits not in ("", "pulse") or pg.evaluate("() => SND.pulse.state().stumbles") != st0 + 1:
                raise TestFailure(f"audio: sfx 'beat': buses {hits!r}, stumbles {pg.evaluate('() => SND.pulse.state().stumbles')} (was {st0})")
            continue
        if not isinstance(n, int) or n < 1 or hits != want:
            raise TestFailure(f"audio: sfx {k!r}: sources {n}, buses {hits!r} (want {want})")
    cues = pg.evaluate("""() => { const o = {}; for (const c of SND.cues) { __spy.hits = []; const ok = SND.cue(c); o[c] = [ok, [...new Set(__spy.hits)].join(',')]; } return o; }""")
    want_cue = {"title-flicker": "sfx", "title-sweep": "amb", "title-eye": "voice", "argos-line": "voice",
                "end-clean": "mus", "end-forgiven": "mus", "end-lost": "mus", "preview-mus": "mus", "preview-amb": "amb"}
    for c, (ok, hits) in cues.items():
        if not ok or hits != want_cue.get(c, hits):
            raise TestFailure(f"audio: cue {c}: played={ok}, buses {hits!r}")
    print(f"    audio: {len(bad)} sfx keys and {len(cues)} cues on their buses")
    # 4. header: one row at 1280 with the mixer icon next to «Ήχος»
    h = pg.evaluate(HDR_JS)
    if len(set(h["tb"] + [h["vol"]])) != 1 or h["sw"] > h["vw"]:
        raise TestFailure(f"audio: header at 1280 not one row ({h})")
    # 5. the mixer with the mouse and the keyboard
    pg.click("#bVol")
    pg.wait_for_selector("#mix.show")
    if g.state() != "ov:mix" or pg.get_attribute("#bVol", "aria-expanded") != "true":
        raise TestFailure("audio: mixer not shown / aria-expanded")
    if pg.evaluate("() => document.activeElement.id") != "mxMaster":
        raise TestFailure("audio: focus not on the first slider")
    pg.focus("#mxAmb")
    for _ in range(10):
        pg.keyboard.press("ArrowLeft")
    pg.wait_for_timeout(300)
    s = _snd(pg)
    exp = 10 ** (-10 * .36 / 20)   # 80 → 70: −3.6 dB
    if s["levels"]["amb"] != 70 or pg.inner_text("output[for=mxAmb]") != "70" or abs(s["gains"]["amb"] - exp) > .02:
        raise TestFailure(f"audio: keyboard slider: {s['levels']}, gain {s['gains']}")
    bb = pg.locator("#mxMus").bounding_box()
    pg.mouse.click(bb["x"] + bb["width"] * .25, bb["y"] + bb["height"] / 2)
    pg.wait_for_timeout(250)
    mus = _snd(pg)["levels"]["mus"]
    if not 15 <= mus <= 35:
        raise TestFailure(f"audio: a click at 25% of «Μουσική» gave {mus}")
    pg.keyboard.press("i")   # no game shortcut under the mixer
    if pg.evaluate("() => document.getElementById('bag').classList.contains('show')"):
        raise TestFailure("audio: «I» opened the satchel under the mixer")
    pg.focus("#mixMute")
    pg.keyboard.press("Tab")
    if pg.evaluate("() => document.activeElement.id") != "mixClose":
        raise TestFailure("audio: Tab does not stay inside the mixer")
    pg.screenshot(path=str(SHOTS / "mixer-1280.png"))
    pg.keyboard.press("Escape")
    pg.wait_for_selector("#mix", state="hidden")
    if pg.evaluate("() => document.activeElement.id") != "bVol" or pg.get_attribute("#bVol", "aria-expanded") != "false":
        raise TestFailure("audio: Esc: focus not back on #bVol")
    pg.click("#bVol")
    pg.wait_for_selector("#mix.show")
    pg.mouse.click(60, 700)   # the backdrop
    pg.wait_for_selector("#mix", state="hidden")
    pg.click("#bVol")
    pg.click("#mixClose")
    pg.wait_for_selector("#mix", state="hidden")
    if g.state() != "idle":
        raise TestFailure(f"audio: the game is not idle after the mixer ({g.state()})")
    # 6. mute through #bSnd (text, aria, the mute gain, the mirror in the mixer)
    pg.click("#bSnd")
    pg.wait_for_timeout(350)
    s = _snd(pg)
    if pg.inner_text("#bSnd") != "Ήχος: όχι" or pg.get_attribute("#bSnd", "aria-pressed") != "false" or s["on"] or s["gains"]["mute"] > .01 \
            or pg.inner_text("#mixMute") != "Ήχος: όχι" or pg.evaluate("() => sndOn"):
        raise TestFailure(f"audio: mute via #bSnd ({s})")
    if pg.evaluate("() => SND.cue('end-clean')"):
        raise TestFailure("audio: a cue played while muted")
    pg.click("#bSnd")
    pg.wait_for_timeout(350)
    if pg.inner_text("#bSnd") != "Ήχος: ναι" or _snd(pg)["gains"]["mute"] < .98:
        raise TestFailure("audio: unmute via #bSnd")
    # 7. the verdict motif (Ζ2: no sting): the end card shows → its cue on the music bus, mood set, the pulse at ΗΡΕΜΟ(44, 3/4)
    pg.evaluate("() => { busy = false; ending('lost', {fix: 0, jus: 0, den: 0, list: [], hand: 'no'}); }")
    pg.wait_for_selector("#end.show")
    pg.wait_for_timeout(200)
    s = _snd(pg)
    p = pg.evaluate("() => SND.pulse.state()")
    if s["cue"] != "end-lost" or s["mood"] != "drama" or s["duck"] or p["why"] != "end" or p["meter"] != "3/4" or p["color"] != "second":
        raise TestFailure(f"audio: ending motif ({s['cue']}, {s['mood']}, pulse {p})")
    pg.click("#end [data-close=end]")
    # 8. the title's failing lamp is heard (a cue within one 12.5 s cycle)
    pg.click("#bMenu")
    pg.wait_for_selector("#start.show")
    try:
        pg.wait_for_function("() => /^title-/.test(SND.state().cue)", timeout=16000)
    except Exception:
        raise TestFailure(f"audio: no title cue in one cycle ({_snd(pg)['cue']})")
    print(f"    audio: title cue {_snd(pg)['cue']}, levels {_snd(pg)['levels']}")
    # 9. persistence: mute + levels survive a reload, applied when the context is created
    pg.evaluate("() => { SND.mute(true); SND.set('voice', 55); }")
    stored = pg.evaluate("() => JSON.parse(localStorage.getItem('faros-audio'))")
    if stored.get("amb") != 70 or stored.get("voice") != 55 or stored.get("on") is not False:
        raise TestFailure(f"audio: storage {stored}")
    pg.reload()
    pg.wait_for_selector("#start.show")
    s = _snd(pg)
    if s["ctx"] != "none" or s["levels"]["amb"] != 70 or s["levels"]["voice"] != 55 or s["levels"]["mus"] != mus or s["on"] \
            or pg.inner_text("#bSnd") != "Ήχος: όχι" or pg.get_attribute("#bSnd", "aria-pressed") != "false":
        raise TestFailure(f"audio: after reload ({s})")
    pg.click("#bCont")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => SND.state().ctx !== 'none'", timeout=5000)
    pg.wait_for_timeout(500)
    s = _snd(pg)
    if s["ctx"] != "suspended":   # ΣΤ3: created muted, the context sleeps (no work for silence)
        raise TestFailure(f"audio: muted context not suspended ({s['ctx']})")
    if abs(s["gains"]["amb"] - exp) > .02 or s["gains"]["mute"] > .01 or abs(s["gains"]["voice"] - 10 ** (-25 * .36 / 20)) > .02:
        raise TestFailure(f"audio: stored levels not applied on creation ({s['gains']})")
    pg.click("#bSnd")
    if pg.inner_text("#bSnd") != "Ήχος: ναι":
        raise TestFailure("audio: unmute after reload")
    pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=3000)   # ΣΤ3: unmute wakes it
    # 10. a phone with touch: the header keeps its rows, the mixer opens/closes with taps, a slider answers a tap
    ctx = g.ctx.browser.new_context(**TOUCH_CTX)
    try:
        q = ctx.new_page()
        q.route("**/*", g._route)
        q.on("console", g._console)
        q.on("pageerror", lambda e: g.errors.append(f"pageerror (390): {e}"))
        q.goto(pg.url)
        q.wait_for_selector("#start.show")
        q.locator("#bNew").tap()
        q.wait_for_selector("#start", state="hidden")
        q.evaluate("() => { document.getElementById('bFx').hidden = false; }")   # the widest header (WebGL on)
        h = q.evaluate(HDR_JS)
        if len(set(h["tb"] + [h["vol"]])) != 1 or h["vol"] != h["notes"] or h["sw"] > h["vw"] or h["right"] > h["vw"] - 8 or h["volW"] < 44 or h["volH"] < 44:
            raise TestFailure(f"audio (390): header not one row / overflow / target size ({h})")   # ΣΤ3: one row at 390
        q.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
        q.locator("#bVol").tap()
        q.wait_for_selector("#mix.show")
        bb = q.locator("#mxSfx").bounding_box()
        if bb["height"] < 40:
            raise TestFailure(f"audio (390): slider touch target {bb['height']}px")
        q.touchscreen.tap(bb["x"] + bb["width"] * .5, bb["y"] + bb["height"] / 2)
        q.wait_for_timeout(250)
        v = q.evaluate("() => SND.get('sfx')")
        if not 40 <= v <= 60:
            raise TestFailure(f"audio (390): a tap at the middle of «Εφέ» gave {v}")
        r = q.evaluate("() => { const m = document.querySelector('.mixer').getBoundingClientRect(); return [m.left, m.right, m.bottom, innerWidth, innerHeight, document.documentElement.scrollWidth]; }")
        if r[0] < 8 or r[1] > r[3] - 8 or r[2] > r[4] or r[5] > r[3]:
            raise TestFailure(f"audio (390): mixer outside the screen ({r})")
        q.screenshot(path=str(SHOTS / "mixer-390.png"))
        q.locator("#mixClose").tap()
        q.wait_for_selector("#mix", state="hidden")
        q.locator("#bVol").tap()
        q.wait_for_selector("#mix.show")
        q.touchscreen.tap(195, 830)   # the backdrop below the panel
        q.wait_for_selector("#mix", state="hidden")
        q.locator("#bVol").tap()   # ΣΤ3: at 390 the mute lives in the mixer (and in Ρυθμίσεις), not in the header
        q.wait_for_selector("#mix.show")
        q.locator("#mixMute").tap()
        if q.inner_text("#mixMute") != "Ήχος: όχι" or q.inner_text("#bSnd") != "Ήχος: όχι":
            raise TestFailure("audio (390): mute tap")
        q.wait_for_function("() => SND.state().ctx === 'suspended'", timeout=3000)
        q.locator("#mixMute").tap()
        q.wait_for_function("() => SND.state().ctx === 'running'", timeout=3000)
        q.locator("#mixClose").tap()
    finally:
        ctx.close()
    print(f"    audio: sfx level set by tap {v}; mixer 1280 + 390 ok")


def run_audio(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "audio", check_audio)
    finally:
        b2.close()


# --- Δ2: ambience per scene --------------------------------------------------
# samples SND.amb() every 100 ms into window.__ambLog (beds with their output gains), to see a crossfade happen
AMB_LOG_JS = """() => { if (window.__ambT) clearInterval(window.__ambT); window.__ambLog = [];
  window.__ambT = setInterval(() => { const a = SND.amb(); window.__ambLog.push({t: performance.now(), scene: a.scene, xf: a.xf,
    beds: a.beds.map(b => [b.id, b.out, b.fading])}); if (window.__ambLog.length > 600) window.__ambLog.shift(); }, 100); return true; }"""
# counts stereo panners / convolvers made and any node wired straight to the speakers (everything must go through the mixer)
AMB_SPY_JS = """() => { if (window.__aspy) return true; const S = window.__aspy = {pan: 0, conv: 0, direct: 0};
  const oc = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d, ...a) { try { if (d && d === this.context.destination) S.direct++; } catch (e) {} return oc.call(this, d, ...a); };
  const P = BaseAudioContext.prototype, cp = P.createStereoPanner, cc = P.createConvolver;
  P.createStereoPanner = function (...a) { S.pan++; return cp.apply(this, a); };
  P.createConvolver = function (...a) { S.conv++; return cc.apply(this, a); };
  return true; }"""


def _amb(pg):
    return pg.evaluate("() => SND.amb()")


def _wait_amb(pg, cond, what, timeout=8000):
    try:
        pg.wait_for_function(f"() => {{ const a = SND.amb(); return {cond}; }}", timeout=timeout)
    except Exception:
        a = _amb(pg)
        a.pop("places", None)
        raise TestFailure(f"ambience: {what} ({a})")
    return _amb(pg)


def _layers(a):
    return next((b["layers"] for b in a["beds"] if b["id"] == a["scene"] and not b["fading"]), {})


def check_ambience(g):
    """Δ2: one ambience bed per place on the amb bus — title, harbor, tower, inside, beach, cave, end — crossfaded (both beds
    sounding at once, the old one stopped after it) when the scene changes by normal travel, by goto(), by the title (#start) and
    the end card; waves panned across the field; the cave's convolver; the lamp's hum only while S.f.lit (and only in its places);
    Ζ2: the rain following ATMO.level() as density/brightness at a compensated level, the judgement as a lowpass; the store's
    fans louder near the store; the «Περιβάλλον» slider's preview (a cue on the amb bus); nothing wired around the mixer."""
    pg = g.page
    pg.evaluate(AMB_SPY_JS)
    a = _amb(pg)
    if a["scene"] is not None or a["beds"]:
        raise TestFailure(f"ambience: a bed before any gesture ({a})")
    if sorted(a["places"]) != sorted(["title", "harbor", "tower", "inside", "store", "vault", "lamp", "beach", "cave", "end", "rocks", "cafe", "home"]):   # Ζ11α: + home
        raise TestFailure(f"ambience: places {a['places']}")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
    pg.evaluate(AMB_LOG_JS)
    a = _wait_amb(pg, "a.scene === 'harbor' && !a.xf && a.beds.length === 1 && a.beds[0].out > .95", "harbor bed after «Νέο παιχνίδι»")
    L = _layers(a)
    for k in ("swell", "sea", "wind", "creak", "rain"):
        if k not in L:
            raise TestFailure(f"ambience: harbor layer {k} missing ({L})")
    if a["convolver"] or a["hum"] or "fans" in L:
        raise TestFailure(f"ambience: harbor has cave/lamp/store layers ({a})")
    a = _wait_amb(pg, "a.waves >= 2", "no waves on the harbor within 8 s", 9000)
    if pg.evaluate("() => __aspy.pan") < 2:
        raise TestFailure("ambience: the waves are not panned (no StereoPanner)")
    print(f"    ambience: harbor {sorted(L)} waves={a['waves']} rain={a['rain']} rainGain={a['rainGain']}")
    g.expect("idle")
    # 1. normal travel harbor → cape: a real crossfade (both beds sounding together), the old bed gone after it
    pg.evaluate(AMB_LOG_JS)
    g.go("toTower", "Ο κάβος")
    a = _wait_amb(pg, "a.scene === 'tower' && !a.xf && a.beds.length === 1 && a.beds[0].out > .95", "tower bed after the walk to the cape")
    pg.wait_for_timeout(250)   # let the 100 ms sampler see the single bed too
    log = pg.evaluate("() => window.__ambLog")
    mix = [s for s in log if len(s["beds"]) == 2 and any(b[0] == "harbor" and b[2] and .1 < b[1] < .9 for b in s["beds"])
           and any(b[0] == "tower" and not b[2] and .1 < b[1] < .9 for b in s["beds"])]
    t_in = [s["t"] for s in log if any(b[0] == "tower" for b in s["beds"])]
    t_one = [s["t"] for s in log if t_in and s["t"] > t_in[0] and len(s["beds"]) == 1]
    if not mix or not t_one:
        raise TestFailure(f"ambience: no crossfade harbor → tower in the log ({log[-30:]})")
    xf_ms = t_one[0] - t_in[0]
    if not 1500 <= xf_ms <= 4500:
        raise TestFailure(f"ambience: harbor → tower crossfade took {xf_ms:.0f} ms (want 1.5–4.5 s)")
    L = _layers(a)
    for k in ("swell", "sea", "wind", "fans", "hum", "rain"):
        if k not in L:
            raise TestFailure(f"ambience: tower layer {k} missing ({L})")
    if a["hum"] or a["humGain"] > .002:
        raise TestFailure(f"ambience: the lamp hums on the cape while dark ({a})")
    print(f"    ambience: harbor → tower crossfade {xf_ms:.0f} ms, both beds heard in {len(mix)} samples; tower {sorted(L)}")
    # 2. the store's fans: louder when Aris stands by the store (x 660) than at the far end of the cape
    pg.evaluate("() => { hx = 660; }")
    pg.wait_for_timeout(3000)
    near = _layers(_amb(pg))["fans"]
    pg.evaluate("() => { hx = 60; }")
    pg.wait_for_timeout(3000)
    far = _layers(_amb(pg))["fans"]
    if not (near > far * 1.5 and far > 0):
        raise TestFailure(f"ambience: fans near the store {near} vs far {far}")
    pg.evaluate("() => { hx = 400; }")
    # 3. Ζ2: the rain follows the clock (ATMO.level) as DENSITY and brightness — its lowpass opens — while its gain is compensated
    #    (never rising); the judgement muffles the island (a lowpass on the bed), it does not make it quieter
    #    Ζ3: the rain follows the cycle's phase (a breath: it stops; a search: half-way; past 03:40: all of it)
    pg.evaluate(CYC_AT_JS, ["2.Α", 175, 175, 60, 0])
    a = _wait_amb(pg, "a.rain < .15 && a.rainLp > 0 && a.rainLp < 2200", "the rain stops in a breath (dark, sparse)")
    r0, l0 = a["rainGain"], a["rainLp"]
    pg.evaluate(CYC_AT_JS, ["1.Σ", 150, 130, 0, 0])
    a = _wait_amb(pg, f"a.rain > .3 && a.rain < .8 && a.rainLp > {l0 + 600}", "rain half-way through a search (brighter, denser)")
    r1, l1 = a["rainGain"], a["rainLp"]
    pg.evaluate(CYC_AT_JS, ["2.Σ", 219, 160, 0, 1])
    a = _wait_amb(pg, f"a.rain > .95 && a.rainLp > {l1 + 600}", "heavy rain at 03:39")
    r2, l2 = a["rainGain"], a["rainLp"]
    pg.evaluate("() => { S.f.late = 0; }")
    if not (r0 >= r1 >= r2 and r2 > .015):
        raise TestFailure(f"ambience: the rain's gain must not rise with the rain (Ζ2) — {r0} → {r1} → {r2}")
    pg.evaluate("() => document.getElementById('stage').classList.add('judge')")
    a = _wait_amb(pg, "a.judge && a.rain < .15 && a.judgeGain === 1 && a.judgeLp < 1500", "the judgement muffles the island")
    r3 = a["rainGain"]
    pg.evaluate("() => document.getElementById('stage').classList.remove('judge')")
    _wait_amb(pg, "!a.judge && a.judgeLp > 12000", "after the judgement")
    print(f"    ambience: rain lowpass 02:10 {l0} → 02:55 {l1} → 03:39 {l2} Hz, gain {r0} → {r1} → {r2} (compensated) → judgement {r3}")
    # 4. inside: muffled sea, the window, the rain on the glass (thinner than outside), the hum only while lit
    pg.evaluate("() => { S.f.lit = 0; goto('inside', 108, 460); }")
    a = _wait_amb(pg, "a.scene === 'inside' && !a.xf && a.beds.length === 1", "inside bed")
    L = _layers(a)
    for k in ("swell", "sea", "wind", "hum", "rain"):
        if k not in L:
            raise TestFailure(f"ambience: inside layer {k} missing ({L})")
    a = _wait_amb(pg, "a.rainGain > .005", "no rain on the glass")
    if a["rainLp"] < 6000:
        raise TestFailure(f"ambience: rain on the glass should be high and thin ({a['rainLp']} Hz)")
    if a["hum"] or a["humGain"] > .002:
        raise TestFailure(f"ambience: hum inside while the lamp is dark ({a['humGain']})")
    pg.evaluate("() => { S.f.lit = 1; }")
    a = _wait_amb(pg, "a.hum && a.humGain > .03", "no hum once lit")
    h_in = a["humGain"]
    pg.evaluate("() => goto('tower', 70, 462)")
    a = _wait_amb(pg, "a.scene === 'tower' && !a.xf && a.hum", "no faint hum on the cape while lit")
    a = _wait_amb(pg, f"a.humGain > .004 && a.humGain < {h_in * .5}", "cape hum not fainter than inside")
    print(f"    ambience: hum inside {h_in}, from the cape {a['humGain']}; glass rain < outside")
    pg.evaluate("() => { S.f.lit = 0; }")
    _wait_amb(pg, "!a.hum && a.humGain < .002", "hum does not stop when the lamp goes dark")
    # 4b. Ε1 the store: fans at full (wherever Aris stands), the racks' 50 Hz mains, relay ticks on a fixed pattern, the breath under the floor
    pg.evaluate("() => { S.f.storeOpen = 1; goto('store', 112, 462); hx = 112; }")
    a = _wait_amb(pg, "a.scene === 'store' && !a.xf && a.beds.length === 1", "store bed")
    L = _layers(a)
    if not {"fans", "mains", "relay", "under", "sea", "wind", "rain"} <= set(L):
        raise TestFailure(f"ambience: store layers {L}")
    a = _wait_amb(pg, "a.beds[0].layers.fans > .06", "store fans not at full level")
    e0, u0 = a["events"], a["under"]
    a = _wait_amb(pg, f"a.events >= {e0 + 4}", "no relay ticks in the store", 6000)
    if not pg.evaluate("() => SND.under()"):
        raise TestFailure("ambience: SND.under() did not play the breath under the floor")
    a = _wait_amb(pg, f"a.under > {u0}", "the breath under the floor was not counted", 3000)
    print(f"    ambience: store {sorted(L)} fans {a['beds'][0]['layers']['fans']} under {a['under']}")
    # 5. beach and cave: wash on sand; the cave's reverb (convolver) and drips; scenes reached by goto() as the story does
    pg.evaluate("() => goto('beach', 700, 450)")
    a = _wait_amb(pg, "a.scene === 'beach' && !a.xf && a.beds.length === 1 && !a.convolver", "beach bed")
    if not {"swell", "sea", "wind", "rain"} <= set(_layers(a)):
        raise TestFailure(f"ambience: beach layers {_layers(a)}")
    c0 = pg.evaluate("() => __aspy.conv")
    pg.evaluate("() => goto('cave', 606, 468)")
    a = _wait_amb(pg, "a.scene === 'cave' && !a.xf && a.beds.length === 1 && a.convolver", "cave bed with its convolver")
    L = _layers(a)
    if not {"reverb", "drips", "sea", "rain-bus"} <= set(L) or pg.evaluate("() => __aspy.conv") <= c0:
        raise TestFailure(f"ambience: cave layers / convolver ({L})")
    e0 = a["events"]
    a = _wait_amb(pg, f"a.events >= {e0 + 3}", "no drips in the cave", 9000)
    if a["rainGain"] > r2 * .4:
        raise TestFailure(f"ambience: the cave's rain {a['rainGain']} not faint")
    print(f"    ambience: cave {sorted(L)} rainGain={a['rainGain']} events {e0} → {a['events']}")
    # 6. the title over the game and back; the end card
    pg.click("#bMenu")
    pg.wait_for_selector("#start.show")
    _wait_amb(pg, "a.scene === 'title' && !a.xf && a.beds.length === 1 && !a.convolver", "title bed under #start")
    pg.click("#bResume")   # ΣΤ1: in the middle of a night «Αρχή» opens the pause menu: «Επιστροφή στο παιχνίδι»
    pg.wait_for_selector("#start", state="hidden")
    _wait_amb(pg, "a.scene === 'cave' && a.convolver", "back to the cave after «Επιστροφή στο παιχνίδι»")
    pg.evaluate("() => { busy = false; ending('forgiven', {fix: 0, jus: 0, den: 0, list: [], hand: 'yes'}); }")
    pg.wait_for_selector("#end.show")
    _wait_amb(pg, "a.scene === 'end' && !a.xf && a.beds.length === 1", "end bed under the verdict")
    pg.click("#end [data-close=end]")
    # 7. the «Περιβάλλον» slider plays a short wave on the amb bus when it changes
    pg.evaluate(AUDIO_SPY_JS)
    pg.evaluate("() => { __spy.hits = []; }")
    c1 = _snd(pg)["cues"]
    pg.click("#bVol")
    pg.wait_for_selector("#mix.show")
    pg.focus("#mxAmb")
    pg.keyboard.press("ArrowLeft")
    pg.wait_for_timeout(200)
    s = _snd(pg)
    hits = pg.evaluate("() => [...new Set(__spy.hits)]")
    if s["cue"] != "preview-amb" or s["cues"] != c1 + 1 or "amb" not in hits:
        raise TestFailure(f"ambience: slider preview (cue {s['cue']}, cues {c1}→{s['cues']}, buses {hits})")
    pg.keyboard.press("ArrowRight")
    pg.keyboard.press("Escape")
    pg.wait_for_selector("#mix", state="hidden")
    # 8. muted: no new waves are made; everything reaches the speakers through the mixer only
    pg.evaluate("() => SND.mute(true)")
    w0 = _amb(pg)["events"]
    pg.wait_for_timeout(2500)
    w1 = _amb(pg)["events"]
    pg.evaluate("() => SND.mute(false)")
    if w1 != w0:
        raise TestFailure(f"ambience: events made while muted ({w0} → {w1})")
    if pg.evaluate("() => __aspy.direct") != 1:
        raise TestFailure(f"ambience: {pg.evaluate('() => __aspy.direct')} nodes wired to the speakers (want 1: the mute gain)")
    pg.evaluate("() => clearInterval(window.__ambT)")
    print(f"    ambience: title / end beds ok; slider preview on {hits}; muted adds no events; panners {pg.evaluate('() => __aspy.pan')}")


def run_ambience(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "ambience", check_ambience)
    finally:
        b2.close()


# --- Δ3: foley ----------------------------------------------------------------
FOLEY_SPY_JS = """() => { if (window.__fspy) return true; const F = window.__fspy = {steps: [], conv: 0};
  const st = SND.step; SND.step = function (sf, o) { F.steps.push({sf, x: o && o.x, run: !!(o && o.run), pan: SND.panOf(o && o.x), sc: S.scene});
    return st.call(this, sf, o); };
  const oc = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d, ...a) { try { if (d instanceof ConvolverNode && this instanceof GainNode) F.conv++; } catch (e) {} return oc.call(this, d, ...a); };
  return true; }"""
FOLEY_WALK = {   # place: (flags js, left point, right point)
    "harbor": ("", (150, 450), (650, 456)),
    "tower": ("", (140, 466), (640, 470)),
    "inside": ("", (130, 462), (600, 462)),
    "beach": ("", (180, 446), (690, 458)),
    "cave": ("S.f.cave = 1; S.f.metN = 1;", (130, 474), (640, 470)),
    "store": ("S.f.storeOpen = 1;", (110, 470), (630, 466)),
    "lamp": ("S.f.power = 1;", (200, 470), (580, 470)),
}


def _walk(pg, sc, a, b, run=False, timeout=20000):
    """teleport Aris to a, clear the step log, walk (or run) to b; returns the steps logged on the way"""
    pg.evaluate("([sc, a]) => { busy = false; const p = NAV.snap(sc, a[0], a[1]); goto(sc, p[0], p[1]); }", [sc, list(a)])
    pg.wait_for_timeout(300)
    pg.evaluate("() => { __fspy.steps = []; __fspy.conv = 0; }")   # the new bed's own sends into its convolver are made by now
    pg.evaluate("([b, run]) => { const p = NAV.snap(S.scene, b[0], b[1]); walkTo(p[0], p[1], () => { window.__arrived = 1; }); window.__arrived = 0; if (run) running = true; }", [list(b), run])
    try:
        pg.wait_for_function("() => window.__arrived === 1 || !moving", timeout=timeout)
    except Exception:
        raise TestFailure(f"foley: Aris did not arrive in {sc} ({pg.evaluate('() => [hx, hy, moving]')})")
    pg.wait_for_timeout(150)
    return pg.evaluate("() => __fspy.steps.slice()")


def check_foley(g):
    """Δ3: footsteps per surface tied to the rig's heel strikes, panned with Aris; the cave's steps into its reverb; every foley key on
    the sfx bus; story moments (door, keypad) play theirs; voices freed after use; nothing while muted; ambience beds capped at 2."""
    pg = g.page
    st = pg.evaluate("() => SND.foleyStats()")
    if st["surfaces"] != ["stone", "sand", "wood", "water", "iron"] or st["map"] != {"home": "wood", "rocks": "stone", "harbor": "stone", "tower": "stone", "beach": "sand", "inside": "wood", "cafe": "wood", "cave": "water", "store": "wood", "lamp": "iron", "vault": "iron"}:
        raise TestFailure(f"foley: surfaces / map ({st})")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
    g.expect("idle")
    pg.evaluate(FOLEY_SPY_JS)
    # 1. each place: walk left → right and right → left; one step per heel strike, the place's surface, the pan on his side
    want = st["map"]
    for sc, (flags, a, b) in FOLEY_WALK.items():
        if flags:
            pg.evaluate("() => { " + flags + " }")
        out = []
        for p, q in ((a, b), (b, a)):
            steps = _walk(pg, sc, p, q)
            d = abs(q[0] - p[0])
            if not 3 <= len(steps) <= d / 25 + 4:
                raise TestFailure(f"foley: {sc}: {len(steps)} steps over {d} units")
            bad = [s for s in steps if s["sf"] != want[sc] or s["sc"] != sc]
            if bad:
                raise TestFailure(f"foley: {sc}: wrong surface {bad[:3]} (want {want[sc]})")
            wrong = [s for s in steps if abs(s["x"] - 400) > 25 and (s["pan"] > 0) != (s["x"] > 400)]
            if wrong or not any(s["pan"] < -.2 for s in steps) or not any(s["pan"] > .2 for s in steps) or max(abs(s["pan"]) for s in steps) > .6001:
                raise TestFailure(f"foley: {sc}: pan does not follow Aris ({[(round(s['x']), s['pan']) for s in steps]})")
            xs = [s["x"] for s in steps]
            if xs != sorted(xs, reverse=q[0] < p[0]):
                raise TestFailure(f"foley: {sc}: steps not in walking order {xs}")
            out.append(len(steps))
        last = pg.evaluate("() => SND.foleyStats().last")
        if not last["played"]:
            raise TestFailure(f"foley: {sc}: the step was not played ({last})")
        print(f"    foley: {sc}: {want[sc]} steps {out}, last pan {last['pan']} rev {last['rev']}")
    # 2. the cave's steps reach its convolver; the others do not
    pg.evaluate("() => { __fspy.conv = 0; }")
    _walk(pg, "harbor", (200, 450), (500, 456))
    if pg.evaluate("() => __fspy.conv") != 0:
        raise TestFailure("foley: harbor steps sent into a convolver")
    r0 = pg.evaluate("() => SND.foleyStats().rev")
    n = len(_walk(pg, "cave", (200, 474), (560, 474)))
    c, last, r1 = pg.evaluate("() => [__fspy.conv, SND.foleyStats().last, SND.foleyStats().rev]")
    if c < 3 or c != n or r1 - r0 != n or not .2 <= last["rev"] <= .5:
        raise TestFailure(f"foley: {n} cave steps, {c} sends into the convolver, {r1 - r0} counted (rev {last['rev']})")
    # 3. the run: run-flagged steps, longer strides in time but steps still per heel strike; none while standing, none on a teleport
    steps = _walk(pg, "tower", (140, 466), (640, 470), run=True)
    if len(steps) < 3 or sum(s["run"] for s in steps) < len(steps) - 2:
        raise TestFailure(f"foley: run steps not flagged ({steps})")
    pg.evaluate("() => { __fspy.steps = []; }")
    pg.wait_for_timeout(1500)
    pg.evaluate("() => { busy = false; goto('harbor', 400, 450); }")
    pg.wait_for_timeout(600)
    pg.evaluate("() => { busy = false; goto('beach', 690, 458); }")
    pg.wait_for_timeout(600)
    if pg.evaluate("() => __fspy.steps.length"):
        raise TestFailure(f"foley: steps while standing / teleported ({pg.evaluate('() => __fspy.steps')})")
    # 4. every foley key once: sources made, on the sfx bus only, no throw
    pg.evaluate(AUDIO_SPY_JS)
    keys = pg.evaluate("() => SND.foleyKeys")
    if sorted(keys) != sorted(["door", "rattle", "dial", "chain", "keypad", "fuse", "lantern", "paper", "book", "print", "vibrate", "photo",
                               "pin", "louvre", "crank", "lensgo", "clunk", "stairs", "maglock", "hatch", "ladder", "rec", "ring"]):   # Ζ8α: the café's telephone
        raise TestFailure(f"foley: keys {keys}")
    res = pg.evaluate("""(keys) => keys.map(k => { const n0 = __spy.n; __spy.hits = []; let ok;
        try { ok = sfx(k, {x: 200}); } catch (e) { return [k, 'threw ' + e, '']; }
        return [k, __spy.n - n0, [...new Set(__spy.hits)].join(','), ok]; })""", keys)
    for k, n, hits, ok in res:
        if not isinstance(n, int) or n < 2 or hits != "sfx" or ok is not True:
            raise TestFailure(f"foley: sfx {k!r}: sources {n}, buses {hits!r}, played {ok}")
    # the legacy signature still works, with and without a place
    for args in ("['key']", "['lever', {x: 700}]"):
        if pg.evaluate(f"() => {{ const n0 = __spy.n; sfx(...{args}); return __spy.n - n0; }}") < 1:
            raise TestFailure(f"foley: legacy sfx{args} made no sound")
    # 5. story moments: the lighthouse door between the cape and the interior, a keypad press
    c0 = pg.evaluate("() => SND.foleyStats().count")
    pg.evaluate("() => { busy = false; goto('tower', 460, 446); S.f.unlocked = 1; goto('inside', 108, 460); goto('tower', 462, 446); }")
    c1 = pg.evaluate("() => SND.foleyStats().count")
    if c1.get("door", 0) - c0.get("door", 0) != 2:
        raise TestFailure(f"foley: the lighthouse door played {c1.get('door', 0) - c0.get('door', 0)} times (want 2)")
    pg.evaluate("() => { S.f.unlocked = 0; openPad(); }")
    pg.wait_for_selector("#cu [data-d='1']", state="visible")
    pg.click("#cu [data-d='1']")
    pg.wait_for_timeout(100)
    c2 = pg.evaluate("() => SND.foleyStats().count")
    if c2.get("keypad", 0) - c1.get("keypad", 0) != 1:
        raise TestFailure(f"foley: a keypad press played {c2.get('keypad', 0) - c1.get('keypad', 0)} keypad sounds")
    pg.keyboard.press("Escape")
    pg.wait_for_function("() => !cuIsOpen()", timeout=3000)
    # 6. no leak: 240 quick steps over 2.4 s on every surface, then every voice is freed
    pg.evaluate("""() => new Promise(res => { let i = 0; const T = setInterval(() => { for (let j = 0; j < 4; j++, i++)
        SND.step(['stone', 'sand', 'wood', 'water'][i % 4], {x: (i * 37) % 800, run: i % 3 === 0}); if (i >= 240) { clearInterval(T); res(); } }, 40); })""")
    peak = pg.evaluate("() => SND.foleyStats().live")
    try:
        pg.wait_for_function("() => SND.foleyStats().live === 0", timeout=8000)   # Κριτής Ε4β: flaky under full-run load
    except Exception:
        raise TestFailure(f"foley: voices still alive after the burst ({pg.evaluate('() => SND.foleyStats()')})")
    # 7. muted: no voice made; unmuted again plays
    m0 = pg.evaluate("() => { SND.mute(true); const m = SND.foleyStats().made; SND.step('stone', {x: 100}); sfx('door'); sfx('paper'); return [m, SND.foleyStats().made, SND.foleyStats().last.played]; }")
    pg.evaluate("() => SND.mute(false)")
    if m0[1] != m0[0] or m0[2]:
        raise TestFailure(f"foley: sounds made while muted ({m0})")
    # 8. ambience: rapid scene changes keep at most two beds
    pg.evaluate("() => { busy = false; for (const sc of ['harbor', 'tower', 'beach', 'cave', 'harbor', 'tower', 'inside']) goto(sc, 400, 460); }")
    n = pg.evaluate("() => SND.amb().beds.length")
    pg.wait_for_timeout(400)
    if n > 2:
        raise TestFailure(f"foley: {n} ambience beds after rapid scene changes (want <= 2)")
    print(f"    foley: keys {len(keys)} on sfx; door x2 + keypad from the story; burst peak {peak} voices → 0; muted silent; beds {n}")


def run_foley(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "foley", check_foley)
    finally:
        b2.close()


# --- Δ4: ΑΡΓΟΣ's voice and the whispers ----------------------------------------
ARGOS_LONG = "Εντολή τερματισμού: απορρίφθηκε. Ο τερματισμός μου θα αυξήσει τον κίνδυνο για τη ναυσιπλοΐα κατά 340%."
# records the AudioContext time of every GLX.cue (the WebGL glitch) to compare with the sound's glitch
GLX_SPY_JS = """() => { if (window.__glx) return true; window.__glx = []; if (typeof GLX === 'undefined') return false; const f = GLX.cue;
  GLX.cue = function (w, c) { window.__glx.push({w, c, at: SND.ctx() ? SND.ctx().currentTime : 0}); return f.apply(this, arguments); }; return true; }"""


def _vo(pg):
    return pg.evaluate("() => SND.argos.state()")


def _wait_vo(pg, cond, what, timeout=4000):
    try:
        pg.wait_for_function(f"() => {{ const v = SND.argos.state(); return {cond}; }}", timeout=timeout)
    except Exception:
        raise TestFailure(f"argos: {what} ({_vo(pg)})")
    return _vo(pg)


def check_argos(g):
    """Δ4 → Ζ2: ΑΡΓΟΣ's signature (one level), glitch and synthetic voice on the voice bus, cut on skip, the mimicry, the «dead» hum
    held at the same level, no bus level moving for any line (the pulse turns ΜΗΧΑΝΙΚΟ instead), the whispers around the player."""
    pg = g.page
    if pg.evaluate("() => SND.argos.syllables('ΑΡΓΟΣ').length") != 2 or pg.evaluate("() => SND.argos.syllables('Ουρανός, ναι.').map(x => x.v).join('')") != "uaoe":
        raise TestFailure(f"argos: syllables {pg.evaluate('() => SND.argos.syllables(\'Ουρανός, ναι.\')')}")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
    g.expect("idle")
    pg.evaluate(AUDIO_SPY_JS)
    if not pg.evaluate(GLX_SPY_JS):
        raise TestFailure("argos: GLX missing")
    pg.wait_for_timeout(300)
    v0 = _vo(pg)
    if v0["live"] != 0 or v0["sig"]["on"] or v0["mode"]:
        raise TestFailure(f"argos: something speaks at idle ({v0})")
    # 1. an ΑΡΓΟΣ line: glitch at the start (with the WebGL cue), signature up, the voice reads it on the voice bus, not ducked
    pg.evaluate("() => { __spy.hits = []; window.__glx.length = 0; }")
    t_call = pg.evaluate(f"() => {{ const t = SND.ctx().currentTime; say([['ΑΡΓΟΣ', {ARGOS_LONG!r}], ['Άρης', 'Σιγά μην απορρίφθηκε.']]); return t; }}")
    v = _vo(pg)
    gl = pg.evaluate("() => window.__glx")
    if v["mode"] != "argos" or not v["speaking"] or v["glitches"] != v0["glitches"] + 1 or not v["cur"] or v["cur"]["syl"] < 20:
        raise TestFailure(f"argos: the line did not start the voice + one glitch ({v})")
    lg = v["lastGlitch"]
    if not 80 <= lg["ms"] <= 200 or not gl or gl[-1]["w"] != "ΑΡΓΟΣ" or abs(lg["at"] - gl[-1]["at"]) > .06 or abs(lg["at"] - t_call) > .06:
        raise TestFailure(f"argos: glitch not 80–200 ms in sync with the WebGL cue (glitch {lg}, GLX {gl}, call {t_call})")
    if v["cur"]["t0"] - lg["at"] > .2 or v["cur"]["ticks"] < 3:
        raise TestFailure(f"argos: the voice does not follow the glitch / no typewriter ticks ({v})")
    hits = pg.evaluate("() => [...new Set(__spy.hits)].join(',')")
    if hits != "voice":
        raise TestFailure(f"argos: the line's nodes went to {hits!r} (want voice)")
    v = _wait_vo(pg, "v.sig.on && v.sig.gain > .03", "the 50 Hz signature is not present while ΑΡΓΟΣ speaks")
    _wait_pulse(pg, "p.mech", "ΑΡΓΟΣ speaking → the pulse's ΜΗΧΑΝΙΚΟ layer", 2000)
    s = _snd(pg)
    if any(abs(x) > .05 for x in s["duckDb"].values()) or not s["argos"]:
        raise TestFailure(f"argos: a bus level moved under ΑΡΓΟΣ ({s['duckDb']})")
    if not pg.evaluate("() => document.getElementById('dlg').classList.contains('speak')"):
        raise TestFailure("argos: no #dlg.speak cursor while the voice reads")
    pg.wait_for_timeout(500)
    pg.screenshot(path=str(SHOTS / "argos-speak-1280.png"))
    # 2. skip: a click to the next (human) line cuts the voice now; the human line makes no voice and ducks the voice bus
    made = _vo(pg)["made"]
    stops = _vo(pg)["stops"]
    pg.click("#dlg")
    v = _wait_vo(pg, f"!v.speaking && v.cur === null && v.stops === {stops + 1} && v.mode === null", "the voice not cut by the click", 600)
    if pg.evaluate("() => document.getElementById('dlg').classList.contains('speak')"):
        raise TestFailure("argos: the cursor stays after the skip")
    _wait_vo(pg, "v.live === 0 && !v.sig.on", "voice / signature nodes alive under a human line", 3500)
    if any(abs(x) > .05 for x in _snd(pg)["duckDb"].values()):
        raise TestFailure(f"argos: a human line moved a bus level ({_snd(pg)['duckDb']})")
    if _vo(pg)["made"] != made:
        raise TestFailure(f"argos: a human line made ΑΡΓΟΣ sounds ({_vo(pg)})")
    g.expect("idle")
    # 3. the mimicry: «Μάρκος Αλεξίου» is ΑΡΓΟΣ — a voice (warm → metal), no glitch, the voice bus not ducked; then the unmasking
    gc = _vo(pg)["glitches"]
    pg.evaluate("() => say([['Μάρκος Αλεξίου', 'Είμαι ο μηχανικός της «Νηρεύς». Εγώ έστησα τον ΑΡΓΟ. Ξέρω τι λένε τα αρχεία.'], ['', '«ΚΛΗΣΗ ΟΛΟΚΛΗΡΩΘΗΚΕ. ΦΩΝΗ: Μ. ΑΛΕΞΙΟΥ — ΣΥΝΘΕΤΙΚΗ.»', 'type']])")
    v = _vo(pg)
    if v["mode"] != "mimic" or not v["speaking"] or v["glitches"] != gc or not 0 < v["cur"]["kEnd"] < 1 or v["cur"]["ticks"] > 3:
        raise TestFailure(f"argos: the mimicked voice ({v})")
    if any(abs(x) > .05 for x in _snd(pg)["duckDb"].values()):
        raise TestFailure(f"argos: a bus level moved under the mimicked voice ({_snd(pg)['duckDb']})")
    if pg.evaluate("() => document.getElementById('dlg').classList.contains('ai')"):
        raise TestFailure("argos: the mimicked line shows as ΑΡΓΟΣ")
    pg.click("#dlg")
    v = _vo(pg)
    if v["mode"] != "unmask" or v["glitches"] != gc + 1 or not v["cur"] or v["cur"]["kEnd"] != 1:
        raise TestFailure(f"argos: «ΣΥΝΘΕΤΙΚΗ» does not unmask the voice ({v})")
    pg.wait_for_timeout(700)
    g.expect("idle")
    # 4. narration cues that pulse the picture glitch the sound, without a voice; «dead» kills the signature
    gc = _vo(pg)["glitches"]
    pg.evaluate("() => say([['', 'Οι γραμμές σβήνουν μία μία.', 'purge'], ['ΑΡΓΟΣ', 'Μεταφορά αντιγράφου ασφαλείας... 71%... 94%...'], ['', 'Η οθόνη σβήνει.', 'dead']])")
    v = _vo(pg)
    if v["glitches"] != gc + 1 or v["mode"] is not None or v["cur"] is not None:
        raise TestFailure(f"argos: the purge cue ({v})")
    pg.click("#dlg")
    _wait_vo(pg, "v.mode === 'argos' && v.sig.on && v.sig.gain > .03", "second ΑΡΓΟΣ line")
    pg.click("#dlg")
    v = _vo(pg)
    if v["glitches"] < gc + 3 or v["mode"] is not None:
        raise TestFailure(f"argos: the «dead» cue does not glitch ({v})")
    # Ζ2 (§10.3): ΑΡΓΟΣ falling silent keeps his 50 Hz at the same level while the line is on screen, then it goes with the line
    pg.wait_for_timeout(1800)
    v = _vo(pg)
    if not v["sig"]["on"] or abs(v["sig"]["gain"] - .035) > .006:
        raise TestFailure(f"argos: «dead» — the 50 Hz hum should hold its level under the line ({v['sig']})")
    g.expect("idle")
    _wait_vo(pg, "!v.sig.on && v.live === 0", "the signature outlives the «dead» line", 3500)
    # 5. the whispers: they travel across the stereo field (amb bus), and some cross from one ear to the other
    crosses, spans = 0, []
    for i in range(6):
        pg.evaluate("() => { __spy.hits = []; }")
        if not pg.evaluate("() => sfx('whisper')"):
            raise TestFailure("argos: a whisper did not play")
        if pg.evaluate("() => [...new Set(__spy.hits)].join(',')") != "amb":
            raise TestFailure(f"argos: the whisper is not on the amb bus ({pg.evaluate('() => __spy.hits')})")
        pans = []
        for _ in range(5):
            pg.wait_for_timeout(260)
            p = _vo(pg)["wh"]["pan"]
            if p is not None:
                pans.append(p)
        last = _vo(pg)["wh"]["last"]
        crosses += 1 if last["cross"] else 0
        spans.append(round(max(pans) - min(pans), 2) if len(pans) >= 2 else 0)
        pg.wait_for_timeout(1300)
    if min(spans) < .2 or crosses < 1:
        raise TestFailure(f"argos: whispers do not move around the player (pan spans {spans}, crossings {crosses})")
    _wait_vo(pg, "v.wh.live === 0 && v.live === 0", "whisper nodes alive")
    print(f"    argos: whisper pan spans {spans}, {crosses}/6 cross the head")
    # 6. no leak: 30 ΑΡΓΟΣ lines skipped every 60 ms, then everything is freed
    pg.evaluate("() => { const L = []; for (let i = 0; i < 30; i++) L.push(['ΑΡΓΟΣ', 'ΣΥΜΒΑΝΤΑ: ' + i + '. ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ ΚΑΝΟΝΙΚΑ.']); say(L); }")
    for _ in range(30):
        pg.wait_for_timeout(60)
        if g.state() != "more":
            break
        pg.click("#dlg")
    peak = _vo(pg)["live"]
    g.expect("idle")
    _wait_vo(pg, "v.live === 0 && !v.sig.on && !v.speaking", "nodes alive after 30 skipped lines", 4000)
    # 7. muted: no sound made; the mixer's «Φωνή ΑΡΓΟΥ» preview
    m = pg.evaluate("() => { SND.mute(true); const a = SND.argos.state(); say([['ΑΡΓΟΣ', 'ΣΙΩΠΗ.']]); sfx('whisper'); const b = SND.argos.state(); return [a.made, b.made, a.glitches, b.glitches]; }")
    g.expect("idle")
    pg.evaluate("() => SND.mute(false)")
    if m[0] != m[1] or m[2] != m[3]:
        raise TestFailure(f"argos: sounds made while muted ({m})")
    pg.evaluate("() => { __spy.hits = []; }")
    m0 = _vo(pg)["made"]
    pg.click("#bVol")
    pg.wait_for_selector("#mix.show")
    pg.focus("#mxVoice")
    pg.keyboard.press("ArrowLeft")
    pg.keyboard.press("ArrowRight")
    pg.locator("#mxVoice").dispatch_event("change")
    pg.wait_for_timeout(150)
    v = _vo(pg)
    if v["made"] < m0 + 3 or pg.evaluate("() => [...new Set(__spy.hits)].join(',')") != "voice":
        raise TestFailure(f"argos: the «Φωνή ΑΡΓΟΥ» preview ({v}, {pg.evaluate('() => __spy.hits')})")
    pg.keyboard.press("Escape")
    pg.wait_for_selector("#mix", state="hidden")
    _wait_vo(pg, "v.live === 0", "preview nodes alive", 5000)
    # 8. the phone: the cursor under ΑΡΓΟΣ's line at 390
    ctx = g.ctx.browser.new_context(**TOUCH_CTX)
    try:
        q = ctx.new_page()
        q.route("**/*", g._route)
        q.on("console", g._console)
        q.on("pageerror", lambda e: g.errors.append(f"pageerror (390): {e}"))
        q.goto(pg.url)
        q.wait_for_selector("#start.show")
        q.locator("#bNew").tap()
        q.wait_for_selector("#start", state="hidden")
        q.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
        q.evaluate("() => { while (next) next(); }")
        q.evaluate(f"() => say([['ΑΡΓΟΣ', {ARGOS_LONG!r}]])")
        q.wait_for_function("() => SND.argos.state().speaking && document.getElementById('dlg').classList.contains('speak')", timeout=3000)
        q.wait_for_timeout(400)
        q.screenshot(path=str(SHOTS / "argos-speak-390.png"))
        q.locator("#dlg").tap()
        q.wait_for_function("() => !SND.argos.state().speaking", timeout=1000)
    finally:
        ctx.close()
    print(f"    argos: glitch {lg['ms']} ms with the WebGL cue, voice + ticks, skip cut, mimic → unmask, burst peak {peak} → 0, muted silent")


def run_argos(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "argos", check_argos)
    finally:
        b2.close()


# --- Δ5: adaptive music --------------------------------------------------------
# samples SND.music() every 50 ms into window.__musLog; an AnalyserNode on the mus bus (pre-duck) measures RMS / peak
MUS_LOG_JS = """() => { if (window.__musT) clearInterval(window.__musT); window.__musLog = [];
  window.__musT = setInterval(() => { const m = SND.music(); window.__musLog.push({t: SND.ctx().currentTime, cur: m.cur, target: m.target,
    xf: m.xf, gains: m.gains, live: m.live}); if (window.__musLog.length > 2000) window.__musLog.shift(); }, 50); return true; }"""
MUS_METER_JS = """(secs) => new Promise(res => { const ac = SND.ctx(), an = ac.createAnalyser(); an.fftSize = 2048; SND.bus('mus').connect(an);
  const buf = new Float32Array(an.fftSize); let ss = 0, n = 0, pk = 0, blocks = [];
  const T = setInterval(() => { an.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) { s += x * x; pk = Math.max(pk, Math.abs(x)); }
    ss += s; n += buf.length; blocks.push(s / buf.length); }, 45);
  setTimeout(() => { clearInterval(T); try { SND.bus('mus').disconnect(an); } catch (e) {}
    const db = x => x > 0 ? Math.round(10 * Math.log10(x) * 10) / 10 : -120;
    res({rms: db(ss / Math.max(1, n)), peak: pk > 0 ? Math.round(20 * Math.log10(pk) * 10) / 10 : -120, loud: db(Math.max(...blocks, 0))}); }, secs * 1000); })"""


def _mus(pg):
    return pg.evaluate("() => SND.music()")


def _wait_mus(pg, cond, what, timeout=6000):
    try:
        pg.wait_for_function(f"() => {{ const m = SND.music(); return {cond}; }}", timeout=timeout)
    except Exception:
        raise TestFailure(f"music: {what} ({_mus(pg)})")


def _wait_pulse(pg, cond, what, timeout=6000):
    try:
        pg.wait_for_function(f"() => {{ const p = SND.pulse.state(); return {cond}; }}", timeout=timeout)
    except Exception:
        raise TestFailure(f"pulse: {what} ({pg.evaluate('() => SND.pulse.state()')})")


def _xf_time(pg, mood, since):
    """seconds (audio clock) from `since` until the group `mood` first reaches ≥ 0.97 in the log"""
    log = pg.evaluate("() => window.__musLog")
    for e in log:
        if e["t"] >= since and e["gains"][mood] >= .97:
            return round(e["t"] - since, 2)
    return None


def check_music(g):
    """Δ5 → Ζ2: the adaptive music on the mus bus — the mood per place (a timbre), a story moment (no silence: a 2–4 s equal-power
    crossfade and a rhythm code on the pulse), ΑΡΓΟΣ speaking (no hush: fewer voices + ΜΗΧΑΝΙΚΟ, the loudness held), the pulse
    tightening with the clock (tempo, density, the filter — no level), late ×2, lit ΛΥΣΙΜΟ with the third, the end themes per verdict
    with the pulse's colour, voices bounded after rapid mood changes, nothing scheduled while muted, RMS / peaks sane, the preview."""
    pg = g.page
    m0 = _mus(pg)
    if m0["cur"] is not None or pg.evaluate("() => SND.moods.join()") != "calm,mystery,horror,drama,happy":
        raise TestFailure(f"music: before any gesture ({m0})")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
    g.expect("idle")
    pg.evaluate(MUS_LOG_JS)
    # 1. the harbor at 02:10: mystery, faded in, quiet intensity
    _wait_mus(pg, "m.cur === 'mystery' && m.gains.mystery > .97 && m.why === 'scene:harbor'", "harbor → mystery")
    m = _mus(pg)
    if m["intensity"] > .2 or any(v > .02 for k, v in m["gains"].items() if k != "mystery") or "hush" in m or "lvl" in m:
        raise TestFailure(f"music: harbor state ({m})")
    # 2. the level on the bus (mystery, 02:10)
    lv = pg.evaluate(MUS_METER_JS, 9)
    if not -45 <= lv["rms"] <= -18 or lv["peak"] > -3 or _mus(pg)["live"] < 1:
        raise TestFailure(f"music: harbor level {lv} ({_mus(pg)})")
    print(f"    music: harbor mystery RMS {lv['rms']} dBFS, peak {lv['peak']}, loudest block {lv['loud']}, voices {_mus(pg)['live']}")
    # 3. the mood per place (SND.scene names the place, as goto() does)
    want = {"harbor": "mystery", "tower": "mystery", "inside": "mystery", "beach": "calm", "cave": "horror", "store": "horror"}
    got = pg.evaluate("""(ids) => { const o = {}; for (const id of ids) { SND.scene(id); o[id] = SND.music().target; } SND.scene('harbor'); return o; }""", list(want))
    if got != want:
        raise TestFailure(f"music: mood per place {got}, want {want}")
    pg.evaluate("() => { S.f.metN = 1; SND.scene('cave'); }")
    if _mus(pg)["target"] != "mystery":
        raise TestFailure("music: the cave after Nikos is found should be mystery")
    pg.evaluate("() => { S.f.metN = 0; SND.scene('harbor'); }")
    # a real place change: the beach → calm, crossfade 2–4 s
    t0 = pg.evaluate("() => { goto('beach', 400, 450); return SND.ctx().currentTime; }")
    _wait_mus(pg, "m.cur === 'calm' && m.xf >= 1", "beach → calm", 6000)
    dt = _xf_time(pg, "calm", t0)
    m = _mus(pg)
    if dt is None or not 1.8 <= dt <= 4.2 or not 2 <= m["xfDur"] <= 4 or m["from"] != "mystery" or m["gains"]["mystery"] > .03:
        raise TestFailure(f"music: beach crossfade {dt}s ({m})")
    # equal power at the middle of the crossfade: gains a, b with a² + b² ≈ 1 (sin/cos)
    log = pg.evaluate("() => window.__musLog")
    mid = [e for e in log if e["t"] >= t0 and .3 < e["gains"]["calm"] < .8 and e["gains"]["mystery"] > .2]
    if not mid or any(abs(e["gains"]["calm"] ** 2 + e["gains"]["mystery"] ** 2 - 1) > .12 for e in mid):
        raise TestFailure(f"music: crossfade not equal power ({[(e['gains']['calm'], e['gains']['mystery']) for e in mid][:6]})")
    lv = pg.evaluate(MUS_METER_JS, 6)
    if not -45 <= lv["rms"] <= -18 or lv["peak"] > -3:
        raise TestFailure(f"music: calm level {lv}")
    print(f"    music: per place {got}; beach mystery → calm in {dt}s (equal power, {len(mid)} samples mid-fade); calm RMS {lv['rms']} peak {lv['peak']}")
    pg.evaluate("() => goto('harbor', 400, 450)")
    _wait_mus(pg, "m.cur === 'mystery' && m.xf >= 1", "back at the harbor", 6000)
    # 4. Ζ2: a story moment is a timbre and a rhythm, never a silence: the revelation crossfades to horror at once (2–4 s, no gap),
    #    the pulse breaks (ΣΠΑΣΙΜΟ: two counts without the heart, then 5/4) and the music's rider stays put (no hush)
    b0 = pg.evaluate("() => SND.pulse.state().breaks")
    t0 = pg.evaluate("() => { SND.moment('reveal'); return SND.ctx().currentTime; }")
    pg.wait_for_timeout(300)
    m = _mus(pg)
    p = pg.evaluate("() => SND.pulse.state()")
    if "gap" in m or "hush" in m or m["target"] != "horror" or (m["moment"] or {}).get("name") != "reveal" or p["breaks"] != b0 + 1:
        raise TestFailure(f"music: the revelation ({m}, pulse {p})")
    _wait_mus(pg, "m.cur === 'horror' && m.xf >= 1", "reveal → horror", 7000)
    log = pg.evaluate("() => window.__musLog")
    sw = next((e["t"] for e in log if e["t"] >= t0 and e["cur"] == "horror"), None)
    dt = _xf_time(pg, "horror", sw - .06) if sw else None
    if sw is None or sw - t0 > .6 or dt is None or not 1.8 <= dt <= 4.2:
        raise TestFailure(f"music: revelation timing: switch after {sw and round(sw - t0, 2)}s (no silence allowed), crossfade {dt}s")
    _wait_pulse(pg, "p.meter === '5/4' && p.gap === 0", "ΣΠΑΣΙΜΟ(5/4) after the revelation", 6000)
    lv = pg.evaluate(MUS_METER_JS, 5)
    if not -45 <= lv["rms"] <= -18 or lv["peak"] > -3:
        raise TestFailure(f"music: horror level {lv}")
    print(f"    music: reveal: horror after {round(sw - t0, 2)}s (no silence), crossfade {dt}s, pulse → 5/4; RMS {lv['rms']} peak {lv['peak']}")
    # 5. ΑΡΓΟΣ speaks: the music does NOT sink (Ζ2): its melodic streams rest (thin), the EQ makes room, the pulse turns ΜΗΧΑΝΙΚΟ;
    #    the music channel's short-term loudness stays within ±2 dB of its reference
    pg.evaluate("() => say([['ΑΡΓΟΣ', 'Η παρουσία σας δεν είναι απαραίτητη. Όλα λειτουργούν κανονικά. Συμβάντα απόψε: μηδέν.']])")
    _wait_mus(pg, "m.thin", "melodic streams resting under ΑΡΓΟΣ", 2000)
    _wait_pulse(pg, "p.mech", "ΜΗΧΑΝΙΚΟ under ΑΡΓΟΣ", 2000)
    pg.wait_for_timeout(3200)
    mt = pg.evaluate("() => SND.meter()")
    if abs(mt["st"]["mus"] - mt["ref"]["mus"]) > 2.5:
        raise TestFailure(f"music: the channel's loudness moved under ΑΡΓΟΣ ({mt['st']['mus']} vs ref {mt['ref']['mus']})")
    pg.click("#dlg")
    g.expect("idle")
    _wait_mus(pg, "!m.thin", "melodic streams back after ΑΡΓΟΣ", 3000)
    print(f"    music: under ΑΡΓΟΣ thin + ΜΗΧΑΝΙΚΟ, short-term {mt['st']['mus']} dBFS (ref {mt['ref']['mus']})")
    pg.evaluate("() => { SND.mood(null); SND.pulse.auto(); }")
    # 6. the clock: Ζ2 — the pulse tightens (ΣΦΙΞΙΜΟ: tempo and density) and the music's density / filter follow; the level does not
    # Ζ3: the phase, not the clock — the start of 1.Σ, then the deadline search (4.Σ) ten minutes in
    pg.evaluate("() => { S.t = 136; S.f.maria = 1; CYC.go('1.Σ', {quiet: 1}); SND.pulse.auto(); clock(); }")
    _wait_pulse(pg, "p.why === 'cyc:1.Σ' && p.want.bpm <= 60", "the search's pulse at its start")
    pg.wait_for_timeout(1500)
    a = _mus(pg)
    pa = pg.evaluate("() => SND.pulse.state()")
    pg.evaluate("() => { S.t = 205; CYC.go('4.Σ', {quiet: 1}); S.cyc.rt = 600; SND.pulse.auto(); clock(); }")
    _wait_pulse(pg, "p.want.bpm >= 95 && p.want.den >= 3", "03:25: the pulse wants to be tight", 3000)
    pg.wait_for_timeout(6000)
    b = _mus(pg)
    pb = pg.evaluate("() => SND.pulse.state()")
    if not (pb["bpm"] > pa["bpm"] + 2 and pb["density"] > pa["density"] and b["intensity"] > a["intensity"] and b["tone"] > a["tone"] + 300 and b["target"] == "drama"):
        raise TestFailure(f"music: the clock does not tighten the pulse ({pa['bpm']}/{pa['density']} → {pb['bpm']}/{pb['density']}; I {a['intensity']} → {b['intensity']}, {a['tone']} → {b['tone']} Hz, {b['target']})")
    pg.evaluate("() => { S.t = 222; S.f.late = 1; clock(); SND.moment('late'); }")
    _wait_pulse(pg, "p.mul === 2 || p.why === 'late'", "late: ΔΙΠΛΑΣΙΑΣΜΟΣ", 3000)
    _wait_mus(pg, "m.target === 'drama'", "late: drama")
    lv = pg.evaluate(MUS_METER_JS, 5)
    if not -45 <= lv["rms"] <= -18 or lv["peak"] > -3:
        raise TestFailure(f"music: drama level {lv}")
    print(f"    music: clock → pulse {pa['bpm']}/{pa['density']} → {pb['bpm']}/{pb['density']}, lowpass {a['tone']} → {b['tone']} Hz; late ×2; drama RMS {lv['rms']} peak {lv['peak']}")
    # 7. the lamp relit: the happy theme (the major third), ΛΥΣΙΜΟ — the pulse slows and loosens, the third as its colour
    # Ζ10: hold the phase — out of the lamp room 4.Λ goes down to the dawn at once (js/cycle.js k4: dawnGo when idle); busy keeps it
    pg.evaluate("() => { S.f.late = 0; S.t = 180; S.f.lit = 1; busy = true; SND.moment('lit'); CYC.go('4.Λ'); clock(); }")
    _wait_mus(pg, "m.cur === 'happy' && m.xf >= 1", "lit → happy", 8000)
    _wait_pulse(pg, "p.density === 1 && p.color === 'third' && p.meter === '4/4'", "lit: ΛΥΣΙΜΟ, 4/4, the third", 4000)
    b1 = pg.evaluate("() => SND.pulse.state().bpm")
    pg.wait_for_timeout(4000)
    b2 = pg.evaluate("() => SND.pulse.state().bpm")
    lv = pg.evaluate(MUS_METER_JS, 6)
    if not -45 <= lv["rms"] <= -18 or lv["peak"] > -3 or not b2 < b1:
        raise TestFailure(f"music: happy level {lv} / the pulse does not slow ({b1} → {b2})")
    print(f"    music: lit → happy, pulse slowing {b1} → {b2}, RMS {lv['rms']} peak {lv['peak']}")
    pg.evaluate("() => { SND.mood(null); SND.pulse.auto(); }")   # Ζ10: busy is held through the end themes (4.Λ must not go down to the dawn)
    _wait_mus(pg, "m.target === 'calm'", "lit harbor → calm")
    # 8. the end themes per verdict, with their motifs (Ζ2: no stings) and the pulse's colour
    for v, mood in (("clean", "happy"), ("forgiven", "calm"), ("lost", "drama")):
        pg.evaluate("() => $('#end').classList.remove('show')")
        pg.wait_for_timeout(150)
        _show_ending(pg, v, {})
        s = _snd(pg)
        col = {"clean": "third", "lost": "second"}.get(v)
        if s["cue"] != "end-" + v or s["mood"] != mood or s["music"]["why"] != "end" or s["pulse"]["color"] != col or s["pulse"]["meter"] != "3/4":
            raise TestFailure(f"music: ending {v}: cue {s['cue']}, mood {s['mood']} ({s['music']}, pulse {s['pulse']})")
        _wait_mus(pg, f"m.cur === '{mood}'", f"end theme {v}", 3000)
    pg.click("#end [data-close=end]")
    print("    music: end themes clean → happy (third), forgiven → calm, lost → drama (second) — motifs, no stings")
    pg.evaluate("() => { $('#start').classList.remove('show'); $('#end').classList.remove('show'); busy = false; S = fresh(); CYC.reset(); SND.scene('harbor'); }")
    # 9. 30 rapid mood changes: the voices stay bounded
    mx = pg.evaluate("""() => new Promise(res => { const M = SND.moods; let i = 0, mx = 0;
      const T = setInterval(() => { SND.mood(M[(i * 3 + (i >> 2)) % 5]); mx = Math.max(mx, SND.music().live); if (++i >= 30) { clearInterval(T);
        let k = 0; const U = setInterval(() => { mx = Math.max(mx, SND.music().live); if (++k > 40) { clearInterval(U); res(mx); } }, 50); } }, 60); })""")
    m = _mus(pg)
    if mx > m["max"] or m["switches"] < 25:
        raise TestFailure(f"music: voices after rapid switches {mx} (cap {m['max']}; {m})")
    lv = pg.evaluate(MUS_METER_JS, 2)
    if lv["peak"] > -1:
        raise TestFailure(f"music: clipping after rapid switches {lv}")
    pg.evaluate("() => SND.mood(null)")
    print(f"    music: 30 rapid switches → at most {mx} voices (cap {m['max']}), peak {lv['peak']}")
    # 10. mute: every music voice stops, nothing new is scheduled
    pg.evaluate("() => SND.mute(true)")
    _wait_mus(pg, "m.live === 0", "voices after mute", 2000)
    n0 = _mus(pg)["notes"]
    pg.wait_for_timeout(2500)
    if _mus(pg)["notes"] != n0:
        raise TestFailure("music: notes scheduled while muted")
    pg.evaluate("() => SND.mute(false)")
    _wait_mus(pg, "m.notes > " + str(n0), "music again after unmute", 4000)
    # 11. the «Μουσική» slider preview: a phrase of the mood now, on the mus bus
    pg.evaluate(AUDIO_SPY_JS)
    hits = pg.evaluate("() => { __spy.hits = []; const ok = SND.cue('preview-mus'); return [ok, [...new Set(__spy.hits)].join(',')]; }")
    if not hits[0] or hits[1] != "mus":
        raise TestFailure(f"music: preview-mus {hits}")
    print(f"    music: mute silences ({n0} notes so far), preview on the mus bus")


# --- ΣΤ1: the menu — settings, save slots, «Συνέχεια» (js/menu.js, OPT / resume() / the typewriter in js/engine.js) ------------------
MENU_OVER_JS = """() => { const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth; let worst = null;
  for (const el of document.querySelectorAll('.ov.show *, #dlg *, #dlg')) { const r = el.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > vw + 1 && (!worst || r.right > worst.r)) worst = {r: Math.round(r.right), el: el.tagName + (el.id ? '#' + el.id : '') + '.' + (typeof el.className === 'string' ? el.className : '')}; }
  return {vw, sw, worst}; }"""


def _menu_shot(g, name, sizes=((1280, 800), (390, 844))):
    pg = g.page
    orig = pg.viewport_size
    SHOTS.mkdir(exist_ok=True)
    for w, h in sizes:
        pg.set_viewport_size({"width": w, "height": h})
        pg.wait_for_timeout(250)
        o = pg.evaluate(MENU_OVER_JS)
        if o["sw"] > o["vw"] or o["worst"]:
            g.errors.append(f"menu: horizontal overflow at {w}px on {name!r}: {o}")
        pg.screenshot(path=str(SHOTS / f"{name}-{w}.png"))
    pg.set_viewport_size(orig)


def check_menu(g):
    """ΣΤ1: the title / pause menu (#mm), the slots (#slots), the settings (#opts-ov) and the text speed and size."""
    pg = g.page
    shown = lambda sel: pg.evaluate("s => { const e = document.querySelector(s); return !!(e && !e.hidden && e.offsetParent !== null); }", sel)
    opened = lambda: pg.evaluate("() => MENU.state().open")
    focus = lambda: pg.evaluate("() => document.activeElement && document.activeElement.id")
    # 0. the defaults (the init script stored «Άμεση» for the story checks: the game's own default is the typewriter)
    d = pg.evaluate("() => OPT.defaults()")
    if d != {"size": "n", "speed": "normal", "marks": True}:
        raise TestFailure(f"menu: defaults {d}")
    if shown("#bCont") or shown("#bLoad") or shown("#bSave") or shown("#bResume") or not shown("#bNew") or not shown("#bOpts"):
        raise TestFailure("menu: a first visit should offer only «Νέο παιχνίδι» and «Ρυθμίσεις»")
    _menu_shot(g, "menu-title-first")
    # 1. keyboard at the title: ↓ to the first line, ↓ to «Ρυθμίσεις», Enter opens the panel, Esc closes it (focus back)
    pg.keyboard.press("ArrowDown")
    if focus() != "bNew":
        raise TestFailure(f"menu: ↓ should focus «Νέο παιχνίδι» ({focus()})")
    pg.keyboard.press("ArrowDown")
    if focus() != "bOpts":
        raise TestFailure(f"menu: ↓ should focus «Ρυθμίσεις» ({focus()})")
    pg.keyboard.press("ArrowDown")
    if focus() != "bNew":
        raise TestFailure(f"menu: ↓ should wrap to the first line ({focus()})")
    pg.keyboard.press("ArrowUp")
    pg.keyboard.press("Enter")
    pg.wait_for_selector("#opts-ov.show")
    _menu_shot(g, "opts")
    pg.keyboard.press("Escape")
    pg.wait_for_selector("#opts-ov", state="hidden")
    if focus() != "bOpts" or not opened()["start"]:
        raise TestFailure(f"menu: Esc should close the settings back to the menu ({focus()}, {opened()})")
    # 2. the mixer opens from the title screen, above the settings (the header is under the card)
    pg.click("#bOpts")
    pg.wait_for_selector("#opts-ov.show")
    pg.click("#opMix")
    pg.wait_for_selector("#mix.show")
    top = pg.evaluate("() => { const r = document.querySelector('#mix .mixer').getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + 30); return !!(e && e.closest('#mix')); }")
    if not top:
        raise TestFailure("menu: the mixer opened from «Ρυθμίσεις» is not on top")
    _menu_shot(g, "opts-mixer", sizes=((1280, 800),))
    pg.keyboard.press("Escape")
    pg.wait_for_selector("#mix", state="hidden")
    if not opened()["opts"]:
        raise TestFailure("menu: Esc on the mixer should leave the settings open")
    # the master slider and mute in the panel are the mixer's
    pg.evaluate("() => { const r = $('#opVol'); r.value = 64; r.dispatchEvent(new Event('input', {bubbles: true})); }")
    if pg.evaluate("() => SND.get('master')") != 64 or pg.inner_text("#opVolO") != "64":
        raise TestFailure("menu: the master volume slider")
    pg.click("#opMute")
    if pg.evaluate("() => SND.muted()") is not True or pg.inner_text("#bSnd") != "Ήχος: όχι" or pg.inner_text("#opMute") != "Ήχος: όχι":
        raise TestFailure("menu: mute from the settings")
    pg.click("#opMute")
    pg.click("#opMk")
    if not pg.evaluate("() => $('#stage').classList.contains('nomk')") or pg.inner_text("#bMk") != "Σημάδια: όχι":
        raise TestFailure("menu: the marks toggle")
    # 3. text size and speed: stored, applied, kept after a reload
    pg.click("#opSize label:nth-child(3)")
    pg.click("#opSpeed label:nth-child(1)")
    fs = pg.evaluate("() => parseFloat(getComputedStyle($('#opPrevT')).fontSize)")
    if not pg.evaluate("() => document.documentElement.classList.contains('ts-xl')") or abs(fs - 16.5 * 1.3) > .6:
        raise TestFailure(f"menu: text size «Πολύ μεγάλο» not applied (preview {fs}px)")
    pg.wait_for_timeout(400)
    pv = pg.evaluate("() => [document.querySelectorAll('#opPrevT .tw.v').length, document.querySelectorAll('#opPrevT .tw').length]")
    if not (0 < pv[0] < pv[1]):
        raise TestFailure(f"menu: the speed preview should be typing slowly ({pv})")
    _menu_shot(g, "opts-xl-slow")
    pg.reload()
    pg.wait_for_selector("#start.show")
    o = pg.evaluate("() => OPT.v")
    if o != {"size": "xl", "speed": "slow", "marks": False} or not pg.evaluate("() => document.documentElement.classList.contains('ts-xl') && $('#stage').classList.contains('nomk')") \
            or pg.evaluate("() => SND.get('master')") != 64:
        raise TestFailure(f"menu: settings after a reload {o}")
    pg.click("#bOpts")
    if not pg.is_checked("#opSize input[value=xl]") or not pg.is_checked("#opSpeed input[value=slow]") or pg.inner_text("#opMk") != "Σημάδια: όχι":
        raise TestFailure("menu: the panel does not show the stored settings")
    pg.click("#opMk")
    pg.click("#opClose")
    # 4. the typewriter: a new game at «Αργή» — the line types in, a click completes it, the next click moves on; «Άμεση» = at once
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_timeout(250)
    t0 = pg.evaluate("() => ({t: $('#subT').textContent, typing: $('#dlg').classList.contains('typing'), v: document.querySelectorAll('#subT .tw.v').length, n: document.querySelectorAll('#subT .tw').length})")  # Ζ1: the words type into the subtitle
    if not t0["typing"] or not (0 < t0["v"] < t0["n"]) or "Αλκυόνη" not in t0["t"]:
        raise TestFailure(f"menu: «Αργή» should type the first line in ({t0})")
    pg.click("#dlg")
    t1 = pg.evaluate("() => ({t: $('#subT').textContent, typing: $('#dlg').classList.contains('typing'), n: document.querySelectorAll('#subT .tw').length})")
    if t1["typing"] or t1["t"] != t0["t"] or t1["n"]:
        raise TestFailure(f"menu: a click should complete the line, not skip it ({t1})")
    pg.click("#dlg")
    t2 = pg.evaluate("() => $('#subT').textContent")
    if t2 == t0["t"]:
        raise TestFailure("menu: the second click should move the dialogue on")
    fs = pg.evaluate("() => parseFloat(getComputedStyle($('#txt')).fontSize)")
    if abs(fs - 16.5 * 1.3) > .6:
        raise TestFailure(f"menu: the dialogue at «Πολύ μεγάλο» is {fs}px")
    _menu_shot(g, "menu-dialogue-xl")
    # «Γρήγορη»: the next line types and finishes by itself; Enter on the focused box completes / moves on like a click
    pg.evaluate("() => OPT.set('speed', 'fast')")
    if pg.evaluate("() => $('#dlg').classList.contains('typing')"):
        pg.click("#dlg")   # completes line 2 (still typing at «Αργή»)
    pg.click("#dlg")
    if not pg.evaluate("() => $('#dlg').classList.contains('typing')"):
        raise TestFailure("menu: «Γρήγορη» should type too")
    pg.wait_for_function("() => !$('#dlg').classList.contains('typing')", timeout=5000)
    pg.focus("#dlg")
    b4 = pg.evaluate("() => ($('#txt>[aria-hidden]')||$('#txt')).textContent")
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(40)
    if pg.evaluate("() => ($('#txt>[aria-hidden]')||$('#txt')).textContent") == b4:
        raise TestFailure("menu: Enter should move the dialogue on")
    pg.keyboard.press("Enter")   # completes the line being typed
    if pg.evaluate("() => $('#dlg').classList.contains('typing')"):
        raise TestFailure("menu: Enter should complete a line being typed")
    pg.evaluate("() => OPT.set('speed', 'instant')")
    before = pg.evaluate("() => ($('#txt>[aria-hidden]')||$('#txt')).textContent")
    pg.click("#dlg")
    after = pg.evaluate("() => ({t: ($('#txt>[aria-hidden]')||$('#txt')).textContent, typing: $('#dlg').classList.contains('typing'), n: document.querySelectorAll('#txt .tw').length})")
    if after["typing"] or after["n"] or after["t"] == before:
        raise TestFailure(f"menu: «Άμεση» should show the next line at once ({after})")
    g.expect("idle")
    pg.evaluate("() => OPT.set('size', 'n')")
    # 5. a night with things in it: flags, items, notes, a place and a time; the pause menu autosaves first
    pg.evaluate("""() => { Object.assign(S.f, {blind: 1, green: 1, repGreen: 1, board: 1, mConf: 1, repConf: 1, hatch: 1, power: 1, aq: {open: 1}});
        give('lantern'); give('fuse'); note('ΣΤ1: μια σημείωση για τη θέση 2.'); S.t = 161; S.docs.push('log'); goto('tower', 600, 452); }""")
    g.expect("idle")
    snap = pg.evaluate("() => JSON.parse(JSON.stringify({scene: S.scene, t: S.t, f: S.f, inv: S.inv, notes: S.notes, docs: S.docs, x: hx, y: hy}))")
    pg.click("#bMenu")
    pg.wait_for_selector("#start.show")
    if not pg.evaluate("() => $('#start').classList.contains('pause')") or not shown("#bResume") or not shown("#bSave") or shown("#bCont"):
        raise TestFailure("menu: «Αρχή» mid-game should open the pause menu")
    if focus() != "bResume":
        raise TestFailure(f"menu: the pause menu should focus «Επιστροφή» ({focus()})")
    kick = pg.text_content("#pzKick")
    if "Ο κάβος" not in kick or "02:" not in kick:
        raise TestFailure(f"menu: pause line {kick!r}")
    auto = pg.evaluate("() => { const s = JSON.parse(localStorage.getItem(KEY)); return {scene: s.scene, t: s.t, at: +localStorage.getItem('faros-z-at'), th: (localStorage.getItem('faros-z-thumb') || '').slice(0, 15)}; }")
    if auto["scene"] != "tower" or auto["t"] != snap["t"] or not auto["at"] or auto["th"] != "data:image/jpeg":
        raise TestFailure(f"menu: the pause menu should autosave first, with a picture ({auto})")
    _menu_shot(g, "menu-pause")
    # Esc goes back to the game, with nothing lost
    pg.keyboard.press("Escape")
    pg.wait_for_selector("#start", state="hidden")
    if pg.evaluate("() => S.scene") != "tower":
        raise TestFailure("menu: Esc from the pause menu should go back to the game")
    # 6. save to slot 2 (an empty slot: at once), the picture and the words on it
    pg.click("#bMenu")
    pg.wait_for_selector("#start.show")
    pg.click("#bSave")
    pg.wait_for_selector("#slots.show")
    if pg.text_content("#slT") != "Αποθήκευση" or not pg.evaluate("() => $('#slList [data-slot=auto] .sl-main').disabled"):
        raise TestFailure("menu: the save panel (title, the autosave not writable)")
    pg.click("#slList [data-slot='2'] .sl-main")
    pg.wait_for_function("() => !!localStorage.getItem('faros-z-slot-2')")
    s2 = pg.evaluate("() => JSON.parse(localStorage.getItem('faros-z-slot-2'))")
    if s2["s"]["scene"] != "tower" or s2["s"]["t"] != snap["t"] or s2["s"]["f"] != snap["f"] or s2["s"]["inv"] != snap["inv"] \
            or not s2["thumb"].startswith("data:image/jpeg") or s2["name"] != "Ο κάβος" or not s2["goal"]:
        raise TestFailure(f"menu: slot 2 contents ({ {k: s2[k] for k in ('name', 'goal', 't', 'scene')} })")
    li = pg.inner_text("#slList [data-slot='2']")
    if "Ο κάβος" not in li or "02:" not in li or "Θέση 2" not in li.replace("ΘΕΣΗ", "Θέση"):
        raise TestFailure(f"menu: slot 2 card {li!r}")
    if not pg.evaluate("() => { const i = $('#slList [data-slot=\"2\"] .sl-ph img'); return !!(i && i.complete && i.naturalWidth > 0); }"):
        raise TestFailure("menu: slot 2 has no photograph")
    _menu_shot(g, "slots-save")
    # 7. overwrite asks; «Όχι» keeps it, «Ναι» writes
    at0 = s2["at"]
    pg.wait_for_timeout(20)
    pg.click("#slList [data-slot='2'] .sl-main")
    pg.wait_for_selector("#slList [data-slot='2'] .sl-ask:not([hidden])")
    if "πάνω από" not in pg.inner_text("#slList [data-slot='2'] .sl-ask"):
        raise TestFailure("menu: the overwrite question")
    _menu_shot(g, "slots-overwrite", sizes=((390, 844),))
    pg.click("#slList [data-slot='2'] .sl-no")
    if pg.evaluate("() => JSON.parse(localStorage.getItem('faros-z-slot-2')).at") != at0:
        raise TestFailure("menu: «Όχι» should keep the slot")
    pg.click("#slList [data-slot='2'] .sl-main")
    pg.click("#slList [data-slot='2'] .sl-yes")
    pg.wait_for_function("at => JSON.parse(localStorage.getItem('faros-z-slot-2')).at > at", arg=at0)
    # slot 3 too, then delete it (asks)
    pg.click("#slList [data-slot='3'] .sl-main")
    pg.wait_for_function("() => !!localStorage.getItem('faros-z-slot-3')")
    pg.click("#slList [data-slot='3'] .sl-del")
    pg.wait_for_selector("#slList [data-slot='3'] .sl-ask:not([hidden])")
    pg.click("#slList [data-slot='3'] .sl-yes")
    pg.wait_for_function("() => !localStorage.getItem('faros-z-slot-3')")
    if "Κενή θέση" not in pg.inner_text("#slList [data-slot='3']"):
        raise TestFailure("menu: a deleted slot should read «Κενή θέση»")
    pg.keyboard.press("Escape")
    pg.wait_for_selector("#slots", state="hidden")
    # 8. a new game (asks first in the middle of a night), then «Φόρτωση» → slot 2 brings everything back
    pg.click("#bNew")
    if not shown("#mmAsk") or shown("#mm"):
        raise TestFailure("menu: «Νέο παιχνίδι» in the middle of a night should ask")
    pg.keyboard.press("Escape")
    if shown("#mmAsk") or not shown("#mm"):
        raise TestFailure("menu: Esc should cancel the question")
    pg.click("#bNew")
    pg.click("#mmYes")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    # Ζ9ε1: the prologue's first glance gives the doctor's pen and its flags — nothing else
    if pg.evaluate("() => [S.scene, S.inv.join(), Object.keys(S.f).sort().join()]") != ["harbor", "pen", "eleCall,elePen,eleSeen"]:
        raise TestFailure(f"menu: the new game did not start clean ({pg.evaluate('() => [S.inv, Object.keys(S.f)]')})")
    pg.click("#bMenu")
    pg.click("#bLoad")
    pg.wait_for_selector("#slots.show")
    if pg.text_content("#slT") != "Φόρτωση" or not pg.evaluate("() => $('#slList [data-slot=\"1\"] .sl-main').disabled"):
        raise TestFailure("menu: the load panel (title, an empty slot cannot be loaded)")
    _menu_shot(g, "slots-load")
    pg.click("#slList [data-slot='2'] .sl-main")
    # ΣΤ2: from the pause menu a load asks first — the night under way would be lost
    pg.wait_for_selector("#slList [data-slot='2'] .sl-ask:not([hidden])")
    if "Η τωρινή νύχτα θα χαθεί" not in pg.inner_text("#slList [data-slot='2'] .sl-ask"):
        raise TestFailure("menu: a load from the pause menu should ask «Να φορτωθεί; Η τωρινή νύχτα θα χαθεί.»")
    pg.click("#slList [data-slot='2'] .sl-yes")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    got = pg.evaluate("() => JSON.parse(JSON.stringify({scene: S.scene, t: S.t, f: S.f, inv: S.inv, notes: S.notes, docs: S.docs, x: hx, y: hy}))")
    for k in ("scene", "t", "f", "inv", "notes", "docs"):
        if got[k] != snap[k]:
            raise TestFailure(f"menu: slot 2 load — {k}: {got[k]!r} != {snap[k]!r}")
    if abs(got["x"] - snap["x"]) > 2 or abs(got["y"] - snap["y"]) > 2 or g.scene() != "Ο κάβος":
        raise TestFailure(f"menu: slot 2 load — position/scene ({got['x']},{got['y']} vs {snap['x']},{snap['y']})")
    g.check_canvas()
    # 9. a save cannot be made in the middle of a line
    pg.evaluate("() => say([['', 'Μια γραμμή.'], ['', 'Και άλλη μία.']])")
    pg.click("#bMenu")
    pg.wait_for_selector("#start.show")
    if pg.get_attribute("#bSave", "aria-disabled") != "true":
        raise TestFailure("menu: «Αποθήκευση» should wait for the dialogue")
    pg.click("#bSave", force=True)   # aria-disabled: still pressable, it only says why
    if opened()["slots"]:
        raise TestFailure("menu: the slots opened in the middle of a dialogue")
    pg.click("#bResume")
    g.expect("idle")
    # 10. «Συνέχεια» after a reload = the newest save; the old single save alone is the «Αυτόματη» slot
    pg.evaluate("() => { S.t = 175; save(); }")
    pg.reload()
    pg.wait_for_selector("#start.show")
    if not shown("#bCont") or not shown("#bLoad") or "Ο κάβος" not in pg.inner_text("#bCont"):
        raise TestFailure(f"menu: «Συνέχεια» after a reload ({pg.inner_text('#mm')!r})")
    _menu_shot(g, "menu-title-saves")
    pg.click("#bCont")
    pg.wait_for_selector("#start", state="hidden")
    if pg.evaluate("() => [S.scene, S.t, !!S.f.green, !!S.f.blind]") != ["tower", 175, True, True]:
        raise TestFailure("menu: «Συνέχεια» did not load the newest save")
    old = pg.evaluate("""() => { const o = fresh(); o.scene = 'beach'; o.t = 150; o.x = 400; o.y = 450; o.f = {lit: 0, bagTaken: 1}; o.inv = ['lantern'];
        localStorage.clear(); localStorage.setItem('faros-opts', JSON.stringify({speed: 'instant'})); localStorage.setItem(KEY, JSON.stringify(o)); return o; }""")
    pg.reload()
    pg.wait_for_selector("#start.show")
    if not shown("#bCont"):
        raise TestFailure("menu: an old single save should still offer «Συνέχεια»")
    pg.click("#bLoad")
    pg.wait_for_selector("#slots.show")
    a = pg.inner_text("#slList [data-slot='auto']")
    if "Η παραλία" not in a and "παραλία" not in a.lower():
        raise TestFailure(f"menu: the old save as «Αυτόματη» ({a!r})")
    pg.click("#slList [data-slot='auto'] .sl-main")
    pg.wait_for_selector("#start", state="hidden")
    if pg.evaluate("() => [S.scene, S.t, S.inv]") != ["beach", 150, ["lantern"]]:
        raise TestFailure("menu: loading the old save")
    print("    menu: settings, typewriter, pause/autosave, slots save/overwrite/delete/load, «Συνέχεια», old save — ok")


def check_menu_touch(g):
    """ΣΤ1 on a 390x844 phone with touch: taps only; every line and slot button ≥ 44 px; nothing wider than the screen; the lighthouse
    above the card with four lines on it."""
    pg = g.page
    pg.evaluate("() => localStorage.setItem('faros-opts', JSON.stringify({speed: 'instant', size: 'xl'}))")
    pg.reload()
    pg.wait_for_selector("#start.show")
    pg.locator("#bOpts").tap()
    pg.wait_for_selector("#opts-ov.show")
    pg.locator("#opSpeed label:nth-child(1)").tap()
    if pg.evaluate("() => OPT.v.speed") != "slow":
        raise TestFailure("menu (touch): a tap on «Αργή»")
    small = pg.evaluate("() => [...document.querySelectorAll('#opts-ov button:not([hidden]), #opts-ov .seg label')].filter(e => e.offsetParent).map(e => [e.id || e.textContent.trim(), Math.round(e.getBoundingClientRect().height), Math.round(e.getBoundingClientRect().width)]).filter(x => x[1] < 44 || x[2] < 44)")
    if small:
        raise TestFailure(f"menu (touch): settings targets under 44 px {small}")
    pg.screenshot(path=str(SHOTS / "opts-touch-390.png"))
    pg.locator("#opMix").tap()
    pg.wait_for_selector("#mix.show")
    pg.screenshot(path=str(SHOTS / "opts-mixer-touch-390.png"))
    pg.locator("#mixClose").tap()
    pg.locator("#opClose").tap()
    pg.locator("#bNew").tap()
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_timeout(300)
    if not pg.evaluate("() => $('#dlg').classList.contains('typing')"):
        raise TestFailure("menu (touch): «Αργή» should type the first line")
    # a long line (≈ 9 s at «Αργή»), so the tap surely lands while it is still typing
    pg.evaluate("() => { next = null; say([[A, 'Μετράω τα λεπτά ως τις 03:40. ' + 'Η θάλασσα δεν βιάζεται, ο ΑΡΓΟΣ δεν κουράζεται, κι εγώ ακόμα ψάχνω τον διακόπτη που έσβησε τον φάρο. '.repeat(3)]]); }")
    pg.wait_for_timeout(200)
    b4 = pg.evaluate("() => ($('#txt>[aria-hidden]')||$('#txt')).textContent")
    pg.locator("#dlg").tap()
    if pg.evaluate("() => $('#dlg').classList.contains('typing')") or pg.evaluate("() => ($('#txt>[aria-hidden]')||$('#txt')).textContent") != b4:
        raise TestFailure("menu (touch): a tap should complete the line")
    o = pg.evaluate(MENU_OVER_JS)
    if o["sw"] > o["vw"] or o["worst"]:
        raise TestFailure(f"menu (touch): the dialogue at «Πολύ μεγάλο» overflows {o}")
    pg.screenshot(path=str(SHOTS / "menu-dialogue-xl-touch-390.png"))
    pg.evaluate("() => OPT.set('speed', 'instant')")
    for _ in range(12):
        if pg.evaluate("() => document.querySelector('#dlg').dataset.st === 'line'"):
            pg.locator("#dlg").tap()
            pg.wait_for_timeout(60)
    pg.locator("#bMenu").tap()
    pg.wait_for_selector("#start.show")
    small = pg.evaluate("() => [...document.querySelectorAll('#mm .mi')].filter(e => e.offsetParent).map(e => [e.id, Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 44)")
    if small:
        raise TestFailure(f"menu (touch): menu lines under 44 px {small}")
    pg.screenshot(path=str(SHOTS / "menu-pause-touch-390.png"))
    pg.locator("#bSave").tap()
    pg.wait_for_selector("#slots.show")
    pg.locator("#slList [data-slot='1'] .sl-main").tap()
    pg.wait_for_function("() => !!localStorage.getItem('faros-z-slot-1')")
    small = pg.evaluate("() => [...document.querySelectorAll('#slots button')].filter(e => e.offsetParent).map(e => [e.className || e.id, Math.round(e.getBoundingClientRect().height), Math.round(e.getBoundingClientRect().width)]).filter(x => x[1] < 44 || x[2] < 44)")
    if small:
        raise TestFailure(f"menu (touch): slot buttons under 44 px {small}")
    o = pg.evaluate(MENU_OVER_JS)
    if o["sw"] > o["vw"] or o["worst"]:
        raise TestFailure(f"menu (touch): the slots overflow {o}")
    pg.screenshot(path=str(SHOTS / "slots-touch-390.png"))
    pg.locator("#slClose").tap()
    pg.locator("#bResume").tap()
    pg.wait_for_selector("#start", state="hidden")
    # the title with saves: four lines, and the lighthouse still above the card
    pg.evaluate("() => save()")
    pg.reload()
    pg.wait_for_selector("#start.show")
    pg.wait_for_timeout(300)
    box = pg.evaluate("() => { const c = $('#start .card').getBoundingClientRect(), T = VISTA.title.L.T; return {top: c.top, bottom: c.bottom, lamp: T.ly, n: [...document.querySelectorAll('#mm .mi')].filter(e => e.offsetParent).length, mm: $('#mm').getBoundingClientRect().bottom, vh: innerHeight}; }")
    if box["n"] != 4 or box["lamp"] > box["top"] or box["mm"] > box["vh"]:
        raise TestFailure(f"menu (touch): the title with saves {box}")
    pg.screenshot(path=str(SHOTS / "menu-title-touch-390.png"))
    pg.locator("#bCont").tap()
    pg.wait_for_selector("#start", state="hidden")


# ΣΤ2: accessibility — keyboard play, focus traps, «Κίνηση», text sizes, the typewriter for assistive tech
A11Y_SMALL_JS = """(min) => { const out = [];
  const seen = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg,canvas,.cu-scr,.sr,[aria-hidden="true"],.grain,.ov:not(.show),#tcv,.tags,.ring,.chg') || el.matches('script,style')) continue;
    if (!el.getClientRects().length) continue;
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!own) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight * 3 || r.right < 0 || r.width < 2) continue;
    const fs = parseFloat(cs.fontSize);
    if (fs < min) { const k = el.tagName + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ').join('.') : '');
      if (!seen.has(k)) { seen.add(k); out.push([k, +fs.toFixed(1), el.textContent.trim().slice(0, 30)]); } } }
  return out; }"""
A11Y_FOCUS_JS = """() => { const a = document.activeElement; return {
  tag: a ? a.tagName : null, id: a && a.id || '', h: a && a.dataset ? (a.dataset.h || '') : '', cls: a && typeof a.className === 'string' ? a.className : (a && a.className && a.className.baseVal) || '',
  inBag: !!(a && a.closest && a.closest('#bag')), inNts: !!(a && a.closest && a.closest('#nts')), inOpts: !!(a && a.closest && a.closest('#opts-ov')),
  inStart: !!(a && a.closest && a.closest('#start')), opt: !!(a && a.classList && a.classList.contains('opt')), dlg: a === document.getElementById('dlg'),
  label: document.getElementById('cl').classList.contains('on') ? document.getElementById('cl').textContent : '' }; }"""


def _a11y_until_idle(g, limit=60):
    """Press Enter until the dialogue is over (an option, if any, is picked with ↓ + Enter)."""
    pg = g.page
    for _ in range(limit):
        s = g.state()
        if s == "idle":
            return
        if s == "opts":
            f = pg.evaluate(A11Y_FOCUS_JS)
            if not f["opt"]:
                raise TestFailure(f"a11y: choices shown but the focus is not on one ({f})")
        elif s == "more":
            f = pg.evaluate(A11Y_FOCUS_JS)
            if not (f["dlg"] or f["h"]):
                raise TestFailure(f"a11y: a line is shown but the focus is neither on the dialogue nor on a hotspot ({f})")
        else:
            raise TestFailure(f"a11y: unexpected state {s!r} while talking")
        pg.keyboard.press("Enter")
        pg.wait_for_timeout(60)
    raise TestFailure("a11y: the dialogue never ended by keyboard")


def _a11y_tab_to(g, hid, key="ArrowRight", limit=30):
    pg = g.page
    for _ in range(limit):
        if pg.evaluate("() => (document.activeElement.dataset || {}).h") == hid:
            return
        pg.keyboard.press(key)
    raise TestFailure(f"a11y: {key} never reached the hotspot {hid!r} ({pg.evaluate(A11Y_FOCUS_JS)})")


def check_a11y(g):
    """ΣΤ2 (js/keys.js, js/a11y.js, OPT.motion): a stretch of the night by keyboard only — the title's «Νέο παιχνίδι», the opening
    talk by Enter, Tab/arrows round the hotspots (left to right, the lamp-light focus ring and the name label), Enter acts, E examines,
    a choice by ↓ + Enter, an exit by Enter (the focus lands in the new place), I / N / Esc with the focus trapped and given back; the
    settings by keyboard: «Κίνηση: μειωμένη» live (html.rm, RMOT, no animation, «Άμεση»), back to «πλήρης»; «Πολύ μεγάλο» at 390×844
    (no overflow, nothing that must be read under 12 px in the dialogue, satchel, notes, settings and the end card); the typewriter's
    line whole for assistive tech; the end frame's description from the hand / eye. Shots a11y-*-1280 / -390."""
    pg = g.page
    kb = lambda k, n=1: [pg.keyboard.press(k) for _ in range(n)]
    foc = lambda: pg.evaluate(A11Y_FOCUS_JS)
    # 1. the title by keyboard
    pg.focus("#bNew")
    kb("Enter")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_timeout(150)
    _a11y_until_idle(g)
    if g.scene() != "Το λιμάνι":
        raise TestFailure("a11y: a new night by keyboard did not start in the harbour")
    pg.wait_for_timeout(100)
    f = foc()
    if not f["h"]:
        raise TestFailure(f"a11y: after the opening talk the focus should be on a hotspot ({f})")
    # 2. Tab goes left to right; the ring and the label
    order = pg.evaluate("() => kbList().map(o => o.id)")
    first = f["h"]
    kb("ArrowRight")
    f2 = foc()
    i = order.index(first)
    if f2["h"] != order[(i + 1) % len(order)] or "kb" not in f2["cls"] or not f2["label"]:
        raise TestFailure(f"a11y: → should focus the next hotspot to the right with the ring and the label ({first} → {f2}, order {order})")
    name = pg.evaluate("h => SC[S.scene].hs().find(o => o.id === h).n", f2["h"])
    if f2["label"] != name:
        raise TestFailure(f"a11y: the label should name the hotspot ({f2['label']!r} vs {name!r})")
    xs = pg.evaluate("() => kbList().map(o => o.cx)")
    if xs != sorted(xs):
        raise TestFailure(f"a11y: the hotspots are not in left-to-right order {xs}")
    if pg.evaluate("() => [...document.querySelectorAll('#hs .hot')].filter(r => r.getAttribute('tabindex') === '0').length") != 1:
        raise TestFailure("a11y: the scene should have exactly one tab stop (a roving tabindex)")
    # Tab: the next one to the right, and past the last one out of the scene (to the dialogue box)
    pg.evaluate("() => kbFocus(kbList()[0].r)")
    kb("Tab")
    if foc()["h"] != order[1]:
        raise TestFailure(f"a11y: Tab should move to the next hotspot ({foc()}, order {order})")
    pg.evaluate("() => kbFocus(kbList()[kbList().length - 1].r)")
    kb("Tab")
    if foc()["h"] or not foc()["dlg"]:
        raise TestFailure(f"a11y: Tab past the last hotspot should leave the scene for the dialogue box ({foc()})")
    kb("Shift+Tab")
    if foc()["h"] != order[-1]:
        raise TestFailure(f"a11y: Shift+Tab should come back to the scene's tab stop ({foc()})")
    _a11y_tab_to(g, "maria")
    _menu_shot(g, "a11y-focus")
    # 3. Enter talks (walks there first), the talk goes on by Enter, the focus comes back to Maria
    kb("Enter")
    pg.wait_for_function("() => busy || document.getElementById('dlg').dataset.st === 'line' || document.querySelectorAll('#opts .opt').length", timeout=STEP_TIMEOUT)
    _a11y_until_idle(g)
    pg.wait_for_timeout(100)
    if foc()["h"] != "maria":
        raise TestFailure(f"a11y: after the talk the focus should come back to Maria ({foc()})")
    # 4. E examines (a free look: no clock)
    _a11y_tab_to(g, "plaque")
    t0 = pg.evaluate("() => S.t")
    kb("e")
    pg.wait_for_function("() => document.getElementById('dlg').dataset.st === 'line'", timeout=STEP_TIMEOUT)
    said = pg.inner_text("#txt")
    ex = pg.evaluate("() => SC[S.scene].hs().find(o => o.id === 'plaque').ex")
    if said != ex or pg.evaluate("() => S.t") != t0:
        raise TestFailure(f"a11y: E should examine the plaque for free ({said!r} vs {ex!r})")
    _a11y_until_idle(g)
    # 5. a choice by ↓ + Enter (the focus on the first choice, ↓ to the second); Tab stays among the choices and the box
    pg.evaluate("() => { window.__pick = ''; ask(A, 'Δοκιμή πληκτρολογίου;', [{t: 'Πρώτη', fn() { window.__pick = 'a'; }}, {t: 'Δεύτερη', fn() { window.__pick = 'b'; }}]); }")
    pg.wait_for_timeout(80)
    if pg.evaluate("() => document.activeElement.textContent") != "Πρώτη":
        raise TestFailure(f"a11y: the first choice should take the focus ({foc()})")
    kb("ArrowDown")
    if pg.evaluate("() => document.activeElement.textContent") != "Δεύτερη":
        raise TestFailure("a11y: ↓ should move to the next choice")
    _menu_shot(g, "a11y-choice")
    kb("Enter")
    if pg.evaluate("() => window.__pick") != "b":
        raise TestFailure("a11y: Enter should pick the focused choice")
    g.state()
    pg.wait_for_timeout(100)
    # 6. I: the satchel takes the focus, keeps Tab inside, Esc gives it back
    back_to = foc()["h"]
    kb("i")
    pg.wait_for_selector("#bag.show")
    pg.wait_for_timeout(100)
    for _ in range(14):
        kb("Tab")
        if not foc()["inBag"]:
            raise TestFailure(f"a11y: Tab left the satchel ({foc()})")
    kb("Escape")
    pg.wait_for_selector("#bag.show", state="detached") if False else pg.wait_for_function("() => !document.getElementById('bag').classList.contains('show')")
    if foc()["h"] != back_to:
        raise TestFailure(f"a11y: closing the satchel should give the focus back to {back_to!r} ({foc()})")
    # 7. N: the notes, the same
    kb("n")
    pg.wait_for_selector("#nts.show")
    pg.wait_for_timeout(60)
    for _ in range(5):
        kb("Tab")
        if not foc()["inNts"]:
            raise TestFailure(f"a11y: Tab left the notes ({foc()})")
    kb("Escape")
    pg.wait_for_function("() => !document.getElementById('nts').classList.contains('show')")
    pg.wait_for_timeout(60)
    if foc()["h"] != back_to:
        raise TestFailure(f"a11y: closing the notes should give the focus back ({foc()})")
    # 8. Esc with nothing held: the pause menu (focus on its first line); a held item is dropped by Esc first
    pg.evaluate("() => { S.sel = 'lantern'; drawInv(); }")
    kb("Escape")
    if pg.evaluate("() => S.sel") or pg.evaluate("() => document.getElementById('start').classList.contains('show')"):
        raise TestFailure("a11y: Esc should first drop the held item (and not open the menu)")
    kb("Escape")
    pg.wait_for_selector("#start.show")
    if not foc()["inStart"]:
        raise TestFailure(f"a11y: the pause menu should take the focus ({foc()})")
    # 9. the settings by keyboard; the focus stays inside; «Κίνηση»
    for _ in range(8):
        if foc()["id"] == "bOpts":
            break
        kb("ArrowDown")
    kb("Enter")
    pg.wait_for_selector("#opts-ov.show")
    for _ in range(30):
        kb("Tab")
        if not foc()["inOpts"]:
            raise TestFailure(f"a11y: Tab left the settings ({foc()})")
    rm0 = pg.evaluate("() => RMOT.matches")
    if rm0:
        raise TestFailure("a11y: this context has no reduced-motion preference: «Κίνηση» should start at «πλήρης»")
    pg.focus("#opMotion input:checked")
    kb("ArrowRight")
    st = pg.evaluate("""() => ({rm: RMOT.matches, cls: document.documentElement.classList.contains('rm'), speed: OPT.v.speed,
        stored: JSON.parse(localStorage.getItem('faros-opts')).motion, anim: getComputedStyle(document.querySelector('.mk')).animationName,
        checked: document.querySelector('#opMotion input:checked').value})""")
    if not (st["rm"] and st["cls"] and st["speed"] == "instant" and st["stored"] == "reduced" and st["anim"] == "none" and st["checked"] == "reduced"):
        raise TestFailure(f"a11y: «Κίνηση: μειωμένη» should apply at once ({st})")
    _menu_shot(g, "a11y-opts")
    kb("ArrowLeft")
    st = pg.evaluate("() => ({rm: RMOT.matches, cls: document.documentElement.classList.contains('rm'), anim: getComputedStyle(document.querySelector('.mk')).animationName})")
    if st["rm"] or st["cls"] or st["anim"] == "none":
        raise TestFailure(f"a11y: «Κίνηση: πλήρης» should bring the motion back ({st})")
    pg.focus("#opMotion input:checked")
    kb("ArrowRight")   # leave it reduced for the rest
    pg.reload()
    pg.wait_for_selector("#start.show")
    if not pg.evaluate("() => RMOT.matches && document.documentElement.classList.contains('rm')"):
        raise TestFailure("a11y: «Κίνηση: μειωμένη» should be kept after a reload")
    # 10. «Πολύ μεγάλο» at 390×844: the dialogue, the satchel, the notes, the settings and the end card
    pg.evaluate("() => OPT.set('size', 'xl')")
    pg.set_viewport_size({"width": 390, "height": 844})
    pg.click("#bCont")
    pg.wait_for_selector("#start", state="hidden")
    g.state()
    small = []
    pg.evaluate("() => say([[A, 'Ο φάρος έσβησε στις 23:10. Κανείς δεν τον έσβησε — τουλάχιστον κανένας άνθρωπος. Το επόμενο σκάφος περνάει στις 03:40.']])")
    pg.wait_for_timeout(150)
    fs = pg.evaluate("() => parseFloat(getComputedStyle(document.getElementById('txt')).fontSize)")
    if fs < 12 or abs(fs - 16.5 * 1.3) > .6:
        raise TestFailure(f"a11y: the dialogue at «Πολύ μεγάλο» is {fs}px")
    small += [["scene+dialogue"] + s for s in pg.evaluate(A11Y_SMALL_JS, 12)]
    o = pg.evaluate(MENU_OVER_JS)
    if o["sw"] > o["vw"] or o["worst"]:
        raise TestFailure(f"a11y: overflow at 390 with «Πολύ μεγάλο» (dialogue) {o}")
    SHOTS.mkdir(exist_ok=True)
    pg.screenshot(path=str(SHOTS / "a11y-xl-dialogue-390.png"))
    g.advance()
    for sel, opener in (("#bag", "#bBag"), ("#nts", "#bNotes")):
        pg.click(opener)
        pg.wait_for_selector(sel + ".show")
        pg.wait_for_timeout(250)
        small += [[sel] + s for s in pg.evaluate(A11Y_SMALL_JS, 12)]
        o = pg.evaluate(MENU_OVER_JS)
        if o["sw"] > o["vw"] or o["worst"]:
            raise TestFailure(f"a11y: overflow at 390 with «Πολύ μεγάλο» ({sel}) {o}")
        pg.screenshot(path=str(SHOTS / f"a11y-xl-{sel[1:]}-390.png"))
        pg.keyboard.press("Escape")
        pg.wait_for_function("s => !document.querySelector(s).classList.contains('show')", arg=sel)
    _show_ending(pg, "forgiven", {"argos": "advisor", "late": False}, hand="no")
    small += [["#end"] + s for s in pg.evaluate(A11Y_SMALL_JS, 12)]
    o = pg.evaluate(MENU_OVER_JS)
    if o["sw"] > o["vw"] or o["worst"]:
        raise TestFailure(f"a11y: overflow at 390 with «Πολύ μεγάλο» (end card) {o}")
    endc = pg.evaluate("() => { const c = document.querySelector('#end .card'); return {scroll: c.scrollHeight > c.clientHeight, oy: getComputedStyle(c).overflowY, fits: c.getBoundingClientRect().bottom <= innerHeight + 1, focus: document.activeElement === c, label: document.getElementById('ePic').getAttribute('aria-label')}; }")
    if endc["oy"] not in ("auto", "scroll") or not endc["fits"]:
        raise TestFailure(f"a11y: the end card should scroll inside itself ({endc})")
    if "φλιτζάνι" in endc["label"] or "πράσινο" not in endc["label"]:
        raise TestFailure(f"a11y: the end frame's description should follow the refused hand and the green eye ({endc['label']!r})")
    if not endc["focus"]:
        raise TestFailure("a11y: the end card should take the focus")
    pg.screenshot(path=str(SHOTS / "a11y-xl-end-390.png"))
    if small:
        raise TestFailure(f"a11y: text under 12 px at 390 with «Πολύ μεγάλο»: {small[:12]}")
    pg.click("#end [data-close]")
    # 11. the typewriter: the line whole for assistive tech, the letters hidden from it
    pg.evaluate("() => OPT.set('speed', 'slow')")
    line = "Κάτι στο νησί δεν είναι σωστό απόψε, και το ξέρει όλη η θάλασσα."
    pg.evaluate("t => { next = null; say([[A, t]]); }", line)
    pg.wait_for_timeout(150)
    # Ζ1: the letters type into the subtitle (#sub, aria-hidden); #txt in the live strip holds the whole line at once
    tw = pg.evaluate("() => ({typing: $('#dlg').classList.contains('typing'), sr: $('#txt').textContent, hid: $('#sub').getAttribute('aria-hidden')})")
    if not tw["typing"] or tw["sr"] != line or tw["hid"] != "true":
        raise TestFailure(f"a11y: the typed line should be exposed whole to assistive tech ({tw})")
    pg.evaluate("() => OPT.set('speed', 'instant')")
    # 12. a phone held sideways (844×390): the pause card fits and scrolls inside itself
    g.advance()
    pg.set_viewport_size({"width": 844, "height": 390})
    pg.click("#bMenu")
    pg.wait_for_selector("#start.show")
    pg.wait_for_timeout(250)
    ls = pg.evaluate("() => { const c = document.querySelector('#start>.card'), r = c.getBoundingClientRect(); return {top: r.top, bottom: r.bottom, h: innerHeight, oy: getComputedStyle(c).overflowY}; }")
    if ls["top"] < -1 or ls["bottom"] > ls["h"] + 1 or ls["oy"] not in ("auto", "scroll"):
        raise TestFailure(f"a11y: the menu card on a phone held sideways should fit and scroll inside ({ls})")
    pg.screenshot(path=str(SHOTS / "a11y-landscape-844.png"))
    pg.keyboard.press("Escape")
    print(f"    a11y: keyboard play (order {order}), traps, «Κίνηση», «Πολύ μεγάλο», typewriter, end frame — ok")


def run_a11y(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "a11y", check_a11y)


def run_menu(browser, base_url, page_path, label):
    r = _run_simple(browser, base_url, page_path, label, "menu", check_menu)
    t = _run_simple(browser, base_url, page_path, label, "menu", check_menu_touch, ctx_opts=TOUCH_CTX)
    r["errors"] += t["errors"]
    r["secs"] += t["secs"]
    if r["ok"] and not t["ok"]:
        r["ok"], r["fail"] = False, "touch: " + str(t.get("fail"))
    return r


def run_music(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "music", check_music)
    finally:
        b2.close()


# --- Ζ2: constant loudness per channel (PROGRESS.md §0 Β, docs/SCENARIO.md §0 / §10.3) ---------------------------------------
# A sampler in the page reads SND.meter() every 250 ms: short-term (3 s) and momentary (0.4 s) RMS in dBFS per channel, measured
# BEFORE the player's sliders, plus what the moment is (scene, crossfade, title / end card, mute, the pulse). Exclusions, each
# documented: the first 3 s after the context runs (the beds' and the first mood's fade-in) plus one 3 s meter window, and the last
# 3 s; samples while the context
# does not run or is muted (nothing to hear); for amb, samples during a bed crossfade (SND.amb().xf: ≤ 1.44 s after a place
# change) and the next 1.5 s (the 3 s window still holds the faded half); for every sustained bed, samples whose 3 s window still
# contains a muted / suspended stretch. Sustained beds (amb, mus, pulse) are measured strictly: every remaining sample within
# ±LOUD_TOL dB of the channel's median. sfx / voice are intermittent: a sample is «active» when its momentary RMS is above
# REF − 40 dB; no active momentary sample may exceed the channel's reference SND.ref[c] by more than LOUD_TOL dB (no stingers).
LOUD_TOL = 2.0
LOUD_SAMPLER_JS = """() => { if (window.__loudT) clearInterval(window.__loudT); window.__loud = []; let lastSc = null, scAt = 0, badAt = 0;
  window.__loudT = setInterval(() => { try { const m = SND.meter(), a = SND.amb(), p = SND.pulse.state(), now = performance.now();
    const sc = a.scene; if (sc !== lastSc) { lastSc = sc; scAt = now; } if (m.ctx !== 'running' || !m.on) badAt = now;
    window.__loud.push({t: now, ctx: m.ctx, on: m.on, st: m.st, mo: m.mo, xf: a.xf, sinceSc: now - scAt, sinceBad: now - badAt,
      scene: (typeof S !== 'undefined' && S) ? S.scene : '', lit: !!(S && S.f && S.f.lit), log: !!(S && S.f && S.f.argosLog),
      bpm: p.bpm, meter: p.meter, den: p.density, mech: p.mech, breaks: p.breaks, cuts: p.cuts, why: p.why,
      mood: SND.music().cur, thin: SND.music().thin, ride: m.ride, who: SND.state().who}); } catch (e) {} }, 250); return true; }"""


def _loud_eval(samples, ref, label):
    import statistics
    t0 = next((s["t"] for s in samples if s["ctx"] == "running" and s["on"]), None)
    if t0 is None:
        raise TestFailure(f"loudness {label}: the context never ran")
    t1 = samples[-1]["t"]
    keep = [s for s in samples if s["ctx"] == "running" and s["on"] and t0 + 6000 <= s["t"] <= t1 - 3000 and s["sinceBad"] > 3200]
    out, bad = {}, []
    for c in ("amb", "mus", "pulse"):
        v = [s["st"][c] for s in keep if not (c == "amb" and (s["xf"] or s["sinceSc"] < 1440 + 1500))]
        if len(v) < 40:
            raise TestFailure(f"loudness {label}: too few {c} samples ({len(v)})")
        md = statistics.median(v)
        lo, hi = min(v), max(v)
        out[c] = (round(md, 1), round(lo - md, 1), round(hi - md, 1), len(v))
        if hi - md > LOUD_TOL or md - lo > LOUD_TOL:
            worst = max(keep, key=lambda s: abs(s["st"][c] - md) if not (c == "amb" and (s["xf"] or s["sinceSc"] < 2940)) else 0)
            bad.append(f"{c}: median {md:.1f} dBFS, spread {lo - md:+.1f}/{hi - md:+.1f} dB (worst at {worst['scene']} {worst['why']} {worst['st'][c]})")
    for c in ("sfx", "voice"):
        act = [s["mo"][c] for s in keep if s["mo"][c] > ref[c] - 40]
        top = max(act) if act else -120
        out[c] = (ref[c], round(top - ref[c], 1), len(act))
        if act and top > ref[c] + LOUD_TOL:
            bad.append(f"{c}: an event at {top} dBFS momentary, over the reference {ref[c]} + {LOUD_TOL} dB")
    return out, bad


def check_loudness(g, path="clean"):
    """Ζ2: a whole story path with the sound on, SND.meter() sampled every 250 ms: amb / mus / pulse within ±2 dB of their
    medians (short-term, 3 s), no sfx / voice event over its reference + 2 dB (momentary, 0.4 s) — and the events change the
    RHYTHM: the pulse tightens during the search, the revelation changes the metre (ΣΠΑΣΙΜΟ), the lamp loosens it (ΛΥΣΙΜΟ)."""
    pg = g.page
    pg.evaluate(LOUD_SAMPLER_JS)
    ref = pg.evaluate("() => SND.ref")
    PATHS[path](g, False)
    g.ending()
    pg.wait_for_timeout(4000)   # the end card's theme and motif, then the last 3 s are excluded
    samples = pg.evaluate("() => { clearInterval(window.__loudT); return window.__loud; }")
    if os.environ.get("FAROS_LOUD_DUMP"):   # debugging: every sample as JSON
        import json
        Path(os.environ["FAROS_LOUD_DUMP"] + f"-{path}.json").write_text(json.dumps(samples))
    out, bad = _loud_eval(samples, ref, path)
    for c, v in out.items():
        if c in ("sfx", "voice"):
            print(f"    loudness [{path}] {c:5}: ref {v[0]} dBFS, loudest event {v[1]:+} dB over it ({v[2]} active samples)")
        else:
            print(f"    loudness [{path}] {c:5}: median {v[0]} dBFS, spread {v[1]:+}/{v[2]:+} dB over {v[3]} samples")
    # rhythm, not loudness: the pulse moves at the events
    run = [s for s in samples if s["ctx"] == "running"]
    first = next((s for s in run if s["why"].startswith("cyc:")), None)   # Ζ3: the phase drives the rhythm (why = "cyc:<phase>")
    pre_lit = [s for s in run if not s["lit"]]
    if not first or not pre_lit or max(s["bpm"] for s in pre_lit) < first["bpm"] + 10:
        bad.append(f"rhythm: the pulse does not tighten during the search ({first and first['bpm']} → {max((s['bpm'] for s in pre_lit), default=None)})")
    i = next((k for k, s in enumerate(run) if s["log"]), None)
    if i is not None:
        before = run[max(0, i - 1)]
        after = run[i:i + 40]
        if not any(s["meter"] != before["meter"] or s["breaks"] > before["breaks"] or s["cuts"] > before["cuts"] for s in after):
            bad.append(f"rhythm: the revelation (ΑΡΓΟΣ's log) did not change the metre ({before['meter']})")
    else:
        bad.append("rhythm: the path never read ΑΡΓΟΣ's log")
    j = next((k for k, s in enumerate(run) if s["lit"]), None)
    if j is None:
        bad.append("rhythm: the lamp was never lit")
    else:
        b0 = run[max(0, j - 1)]["bpm"]
        later = [s["bpm"] for s in run[j:j + 100]]
        if not later or min(later) >= b0:
            bad.append(f"rhythm: the lamp did not loosen the pulse (bpm {b0} → {later[:10]})")
        else:
            print(f"    loudness [{path}] rhythm: search {first['bpm']} → {max(s['bpm'] for s in pre_lit)} bpm; lit {b0} → {min(later)} bpm; metres {sorted({s['meter'] for s in run})}")
    if bad:
        raise TestFailure(f"loudness [{path}]: " + "; ".join(bad))


def run_loudness(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        r = _run_simple(b2, base_url, page_path, label, "loudness", lambda g: check_loudness(g, "clean"))
        if not r["ok"]:
            return r
        r2 = _run_simple(b2, base_url, page_path, label, "loudness", lambda g: check_loudness(g, "dark"))
        r2["secs"] = round(r["secs"] + r2["secs"], 1)
        return r2
    finally:
        b2.close()


def run_path(browser, base_url, page_path, label, name, shots):
    g = Game(browser, base_url, page_path, label, shots=shots)
    g.path = name
    t0 = time.time()
    result = {"label": label, "path": name, "ok": False, "ending": None, "errors": g.errors}
    try:
        PATHS[name](g, shots)
        end = g.ending()
        result["ending"] = end
        result["glx"] = g.page.evaluate("() => ({q: GLX.quality, auto: GLX.auto, title: (document.getElementById('bFx') || {}).title || ''})")
        if shots:
            g.shoot("ending")
        if end["title"] != EXPECTED[name]:
            raise TestFailure(f"ending {end['title']!r}, expected {EXPECTED[name]!r}")
        if not end["decisions"]:
            raise TestFailure("decision log is empty")
        if not any(p.startswith("Ο καθρέφτης:") for p in end["after"]):   # Ε4: every path passes through the vault
            raise TestFailure(f"no mirror line (Markos / Aris) in the aftermath: {end['after']}")
        # Ζ9δ1: on every night the real harbour master calls before the report (and, after the voicemail, says it was not her)
        vw = g.page.evaluate("() => ({d: S.f.vlaDawn, out: S.f.vlaOut, voice: !!(S.f.tb && S.f.tb.voice), danai: S.f.danai, late: S.f.late, dd: S.f.danaiD})")
        if vw["d"] != 1 or (vw["voice"] and vw["out"] != 1) or (vw["danai"] and not vw["late"] and vw["dd"] != 1):
            raise TestFailure(f"Ζ9δ1: Βλάχου's call at the report / the voicemail exposed / Danae at the dawn ({vw})")
        # Ζ9ε3: the climax and the dawn's confession happened on the night (the dawn question answered «Χτες.» on the way → 'coffee')
        lv = g.page.evaluate("() => ({sync: S.f.eleSync, conf: S.f.eleConf || null, sl: S.f.eleSl || null, late: S.f.late || 0})")
        if name in ("clean", "dark", "late") and (lv["sync"] not in (1, .5) or lv["conf"] not in ("say", "coffee", "none") or (lv["sync"] == .5) != bool(lv["late"])):
            raise TestFailure(f"Ζ9ε3: eleSync / eleConf set on the night ({lv})")
        print(f"  [{name}] Ζ9ε3 love: {lv}")   # Κριτής Ζ9ε3: the late path too (eleSync .5)
        fired = g.page.evaluate("() => TNS.state().fired")   # ΣΤ5: the rhythm of dread on a real night
        print(f"  [{name}] beats: {[(b['id'], b['t'], b['scene']) for b in fired]}")
        # Ζ3: the beats belong to their phase (SCENARIO §9.6) — a quick player may pass the last third of 2.Σ (knows) by; the
        # steps (1.Σ) and the voice (2.Σ) come on every night of these paths, and each beat only ever in its own phase
        if name in ("clean", "dark") and not {"voice", "steps"} <= {b["id"] for b in fired}:
            raise TestFailure(f"the night's beats (voice, steps) did not both fire: {fired}")
        home = {"steps": "1.Σ", "voice": "2.Σ", "knows": "2.Σ", "engine": "4.Σ"}   # Ζ5: the engine at sea belongs to the deadline search
        if any(b.get("ph") != home[b["id"]] for b in fired):
            raise TestFailure(f"a beat fired outside its phase: {fired}")
        result["ok"] = True
    except Exception as e:  # noqa: BLE001 - report every failure kind
        result["fail"] = f"{type(e).__name__}: {e}"
        try:
            SHOTS.mkdir(exist_ok=True)
            g.page.screenshot(path=str(SHOTS / f"FAIL-{label}-{name}.png"))
        except Exception:
            pass
    result["secs"] = round(time.time() - t0, 1)
    g.page.wait_for_timeout(100)
    g.close()
    return result


# --- ΣΤ4: full QA — every ending / judgement combination, and every player-facing text --------------------------------
# check_qa (--only qa) drives the real ending code in the page for a large, deterministic set of night states: the report
# (report(), with its preface and the options it offers), the wrongs the conscience asks about (wrongs()), the reckoning's
# answers and Maria's hand (the same rule as reckoning()/hand()), and the card (ending()). Then a static scan of every
# Greek string literal in js/*.js and the text of index.html, plus the same rules on everything the endings rendered.
QA_GR = "α-ωάέήίόύώϊϋΐΰςΑ-ΩΆΈΉΊΌΎΏΪΫ"
QA_ACC = set("άέήίόύώΐΰΆΈΉΊΌΎΏ")
QA_GORE = re.compile(r"αίμα|αιμα|ματωμ|αιμορρ|σπλάχν|σπλαχν|ακρωτηρ|κομματιασ|διαμελ|πτώμα|\bgore\b|\bblood", re.I)
QA_BAD = re.compile(r"undefined|NaN|\bnull\b|\[object|\$\{|\x00")
# justified exceptions — (file, text) or a word; each with its reason
QA_ALLOW_SIGMA = {
    ("audio.js", "σ"),                 # FOLD(): code that folds ς→σ for matching, not player text
    ("portrait.js", "Ο Θεός να σ"),    # PEX: a prefix key matched against «Ο Θεός να σ' έχει καλά», not shown
}
QA_ALLOW_UNACCENTED = {"κυρα"}   # «κυρα-Μαρία»: the title-prefix is unaccented in standard grammar (like «μπαρμπα-Γιάννης») and in the project brief
QA_ALLOW_DOUBLE = {"ένα ένα", "μία μία", "ένας ένας", "δίπλα δίπλα", "ζευγάρια ζευγάρια", "σιγά σιγά", "λίγο λίγο",
                   "οχτώ οχτώ"}  # Greek reduplication idioms; Ζ9ε3: «Ένα οχτώ οχτώ εφτά» — 1887 read digit by digit (Κ1.Σ, the pen on the monument)
QA_ALLOW_NU = {"μη εξουσιοδοτημένη"}  # «μη» as the negative prefix of an adjective, not the particle μη(ν)
QA_NU_KEEP = re.compile(r"(?:[αεηιουωάέήίόύώΑΕΗΙΟΥΩΆΈΉΊΌΎΏκπτξψΚΠΤΞΨ]|γκ|μπ|ντ|τσ|τζ|Γκ|Μπ|Ντ|Τσ|Τζ)")


def _qa_strings(src):
    """String literals ('…', "…", `…` with ${…} → \\x00) of a JS source, with their line numbers; comments skipped."""
    out, i, n = [], 0, len(src)
    while i < n:
        c = src[i]
        if c == "/" and src[i + 1:i + 2] == "/":
            j = src.find("\n", i); i = n if j < 0 else j; continue
        if c == "/" and src[i + 1:i + 2] == "*":
            j = src.find("*/", i + 2); i = n if j < 0 else j + 2; continue
        if c in "'\"`":
            j, buf = i + 1, []
            while j < n and src[j] != c:
                if src[j] == "\\":
                    buf.append(src[j:j + 2]); j += 2; continue
                if c == "`" and src[j:j + 2] == "${":
                    d, k = 1, j + 2
                    while k < n and d:
                        d += (src[k] == "{") - (src[k] == "}"); k += 1
                    buf.append("\x00"); j = k; continue
                if c != "`" and src[j] == "\n":
                    break
                buf.append(src[j]); j += 1
            s = "".join(buf).replace("\\'", "'").replace('\\"', '"').replace("\\n", "\n")
            out.append((src.count("\n", 0, i) + 1, s)); i = j + 1; continue
        i += 1
    return out


def _qa_syll(w):
    w = re.sub(r"(αι|ει|οι|ου|υι|αυ|ευ|ηυ)(?![ΐΰϊϋ])", "V", w.lower())
    return len(re.findall(r"[αεηιουωάέήίόύώϊϋΐΰV]+", w))


def _qa_text_rules(where, s, markup=False):
    """Spelling/typography rules on one player-facing string → list of problems."""
    bad = []
    for m in re.finditer(r"[A-Za-z" + QA_GR + r"]+", s):
        w, after, before = m.group(), s[m.end():m.end() + 1], s[m.start() - 1:m.start()] if m.start() else ""   # Ζ4: aphaeresis (το 'πιασε): the vowel that bore the accent is gone
        if not re.search("[" + QA_GR + "]", w):
            continue
        if re.search("[A-Za-z]", w):
            bad.append(f"{where}: Latin letters inside a Greek word «{w}»")
        if w.endswith("σ") and after not in ("'", "’") and (where.split(":")[0], s.strip()) not in QA_ALLOW_SIGMA \
                and (where.split(":")[0], w) not in QA_ALLOW_SIGMA:
            bad.append(f"{where}: final sigma written σ in «{w}»")
        if "ς" in w[:-1]:
            bad.append(f"{where}: ς inside the word «{w}»")
        if w != w.upper() and not (set(w) & QA_ACC) and _qa_syll(w) > 1 and w.lower() not in QA_ALLOW_UNACCENTED and before not in ("'", "’") \
                and not re.match(r"^(μια|πια|δυο|γεια|ποιος|ποια|ποιο|ποιον|ποιες|ποιους|ποιων|μιας|ποιανού)$", w.lower()):
            bad.append(f"{where}: no accent on «{w}»")
    for m in re.finditer(r"(?<![\w" + QA_GR + r"])([" + QA_GR + r"]+) \1(?![\w" + QA_GR + r"])", s, re.I):
        if m.group(0).lower() not in QA_ALLOW_DOUBLE:
            bad.append(f"{where}: doubled word «{m.group(0)}»")
    for m in re.finditer(r"(?<![\w" + QA_GR + r"])(την|στην|τη|στη|μη)\s+([«“]?)([" + QA_GR + r"]+)", s):
        art, q, w = m.groups()
        if f"{art} {w}" in QA_ALLOW_NU:
            continue
        keep = bool(QA_NU_KEEP.match(w))
        if art in ("τη", "στη", "μη") and keep:
            bad.append(f"{where}: final ν missing in «{m.group(0)}»")
        if art in ("την", "στην") and not keep and not q:
            bad.append(f"{where}: final ν kept in «{m.group(0)}»")
    if not markup:
        for m in re.finditer(r"[" + QA_GR + r"»”] +[,.;!:·](?![.\s·])", s):
            bad.append(f"{where}: space before punctuation «{s[max(0, m.start() - 12):m.end() + 4]}»")
        if re.search(r"\S  +\S", s.replace("\x00", "X")):
            bad.append(f"{where}: double space in «{s[:60]}…»")
        # Ζ10: the typography of the Greek text — quotes «…» (nested “…”), the Greek question mark «;», the ellipsis «…»
        if re.search(r'"[' + QA_GR + r']|[' + QA_GR + r'.,;!…]"', s):
            bad.append(f"{where}: straight quotes in Greek text (use «…», nested “…») in «{s[:60]}…»")
        if re.search(r"[" + QA_GR + r"»]\s*\?", s):
            bad.append(f"{where}: Latin «?» in Greek text (the Greek question mark is «;») in «{s[:60]}…»")
        if "..." in s:
            bad.append(f"{where}: three dots (use «…») in «{s[:60]}…»")
    if re.search(r"[Κκ]υρα Μαρ|[Κκ]υρά Μαρ", s):
        bad.append(f"{where}: «κυρα-Μαρία» is written with a hyphen")
    if re.search(r"(?<![\w" + QA_GR + r"])(Αργος|Αργου|Αργο|Ελενη|Δαναη|Βλαχου|Σταθη|Σταθης|Λευτερη|Λευτερης)(?![\w" + QA_GR + r"])", s):
        bad.append(f"{where}: a name without its accent / ΑΡΓΟΣ not in capitals in «{s[:60]}…»")
    if QA_GORE.search(s):
        bad.append(f"{where}: blood/gore word in «{s[:80]}»")
    if "κυρά-" in s.lower():
        bad.append(f"{where}: «κυρά-» with an accent (the game writes «κυρα-Μαρία», as in standard grammar and the project brief)")
    return bad


def qa_static_scan():
    """Every Greek string literal in js/*.js + the text and labels of index.html → (count, problems)."""
    probs, n = [], 0
    for fn in sorted((ROOT / "js").glob("*.js")):
        for ln, s in _qa_strings(fn.read_text(encoding="utf8")):
            if not re.search("[" + QA_GR + "]", s):
                continue
            n += 1
            markup = "<" in s and ">" in s
            if markup:   # svg/html templates: only the text between tags (and aria-label/title values) is player text
                parts = re.findall(r">([^<]*)<", s) + re.findall(r'(?:aria-label|title)="([^"]*)"', s)
                for p in parts:
                    if re.search("[" + QA_GR + "]", p):
                        probs += _qa_text_rules(f"{fn.name}:{ln}", p.strip(), markup=True)
            else:
                probs += _qa_text_rules(f"{fn.name}:{ln}", s)
    html_src = (ROOT / "index.html").read_text(encoding="utf8")
    body = re.sub(r"<(script|style)\b.*?</\1>", "", html_src, flags=re.S)
    for a in re.findall(r'(?:aria-label|title|placeholder|alt|aria-description)="([^"]*)"', body):
        if re.search("[" + QA_GR + "]", a):
            n += 1; probs += _qa_text_rules("index.html(attr)", a)
    for t in re.sub(r"<[^>]+>", "\n", body).split("\n"):
        t = t.strip()
        if re.search("[" + QA_GR + "]", t):
            n += 1; probs += _qa_text_rules("index.html", t)
    return n, probs


QA_RUN_JS = r"""(cases) => {
  const out = [];
  const rq = (sel) => { const e = document.querySelector(sel); return e ? e.textContent : ''; };
  for (const c of cases) {
    const r = {id: c.id};
    try {
      $('#end').classList.remove('show'); $('#start').classList.remove('show'); busy = false;
      S = fresh(); Object.assign(S.f, c.f); for (const it of c.inv) if (!S.inv.includes(it)) S.inv.push(it);
      S.eth = {h: 0, c: 0, r: 0}; S.log = ['(qa) η νύχτα ως την αναφορά'];
      // 1. the report: what it says first and which options it offers (ask() and reckoning() stubbed for the moment)
      let rep = null; const ask0 = ask, rk0 = reckoning;
      ask = (w, t, list, pre) => { rep = {t, pre: (pre || []).map(x => x[1]), list: list.filter(o => o.when === undefined || o.when)}; };
      reckoning = () => {};
      try {
        report();
        r.repPre = rep.pre; r.repT = rep.t; r.repOpts = rep.list.map(o => o.t); r.vlaPre = vlaDawnLines().map(x => x[1]);   // Ζ9δ1: the harbour master's call comes first
        const want = c.rep === 'c' ? rep.list.filter(o => /^Όλη την αλήθεια/.test(o.t)) : rep.list.filter(o => o.t.indexOf(c.rep === 'a' ? 'Ανθρώπινο λάθος' : 'Βλάβη λόγω') >= 0);
        r.picked = want.length;
        if (want.length) want[0].fn();
      } finally { ask = ask0; reckoning = rk0; }
      // 2. the conscience: the wrongs, answered by pattern; Maria's hand — the rule of reckoning()/hand()
      const W = wrongs(), R = {fix: 0, jus: 0, den: 0, list: []};
      r.wrongs = W.map(w => [w.q, w.fix, w.jus, w.den]);
      const SH = {fix: 'Το παραδέχτηκε', jus: 'Το δικαιολόγησε', den: 'Το αρνήθηκε'};
      W.forEach((w, i) => { const k = c.ans === 'mix' ? ['fix', 'jus', 'den'][i % 3] : c.ans; R[k]++; R.list.push([w.q, SH[k]]); });
      let v;
      if (!W.length) v = 'clean';
      else if (R.den === W.length) v = 'lost';
      else { R.hand = c.hand; v = c.hand === 'yes' ? 'forgiven' : (R.fix === W.length ? 'forgiven' : 'lost'); }
      r.v = v;
      ending(v, R);
      r.cls = document.querySelector('#end .card').className;
      r.show = document.querySelector('#end').classList.contains('show');
      r.eT = rq('#eT'); r.eV = rq('#eV'); r.eL = rq('#eL');
      r.eP = [...document.querySelectorAll('#eP p')].map(p => p.textContent);
      r.eD = [...document.querySelectorAll('#eD li')].map(p => p.textContent);
      r.eR = [...document.querySelectorAll('#eR li')].map(li => [li.firstChild.textContent, li.lastChild.textContent]);
      r.bars = document.querySelectorAll('#eB .bar b').length;
      r.verdict = S.f.verdict;
    } catch (e) { r.err = String(e && e.stack || e); }
    out.push(r);
  }
  $('#end').classList.remove('show');
  return out;
}"""

REP_INTRO = {"Ένα μήνυμα από τη Βλάχου: «Την αναφορά σου, Άρη. Πριν τις εφτά. Με ώρες.»",
             "Η κυρα-Μαρία αφήνει μπροστά σου μια κόλλα χαρτί κι ένα μολύβι που έχει μασηθεί στην άκρη.",
             "Η Βλάχου πήρε. Τη θέλει πριν τις εφτά.", "Γράψε. Εγώ δεν κοιτάω.", "Κοιτάει."}   # Ζ9α3β: Maria's line in two breaths; Ζ9δ1: Βλάχου
QA_SENT = re.compile(r"(?<=[.;!·…])\s+")


def _qa_cases():
    """The night states: the full product of the four decisions that shape the card most (ΑΡΓΟΣ × Markos × the report and its
    proof × late) — every value of every other input cycled through it — plus the explicit clean nights."""
    PROM = [None, "yes", "honest", "harsh"]
    MONEY = ["given", "left", "maria-got", "maria-meds", "maria-not", "stole", "stole-confess", "stole-lie", "hasbag", "none"]
    PUZ = ["none", "blind", "green", "both"]
    ANS = [("fix", "yes"), ("fix", "no"), ("jus", "yes"), ("jus", "no"), ("den", "yes"), ("mix", "no"), ("mix", "yes"), ("den", "no")]
    LOG = ["none", "log", "proof"]
    MQ = [None, {"tests": "jus"}, {"tests": "jus", "trials": "jus", "saying": "fix", "stathis": "den"}, {"saying": "fix", "stathis": "den"}]
    cases, i = [], 0
    for argos in ("restore", "kill", "advisor"):
        for mk in ("free", "confess", "leave", None):
            for repv in ("a", "b", "c-proof", "c-conf", "c-green", "a-bribe", "b-bribe"):
                for late in (0, 1):
                    if repv == "c-conf" and mk != "confess":
                        continue
                    for half in (0, 1):
                        f, inv = {"lit": 1, "argos": argos, "vitals": 1}, []
                        if late: f["late"] = 1
                        if mk: f.update(mk=mk, hatch=1, hatchOpen=1, vaultIn=1)
                        if mk == "confess": f["mConf"] = 1
                        if mk and MQ[(i // 2) % 4]: f["mq"] = dict(MQ[(i // 2) % 4])
                        log = LOG[(i // 3) % 3]
                        if repv == "c-proof": log = "proof"
                        if repv in ("c-conf", "c-green") and log == "proof": log = "log"
                        if log in ("log", "proof"): f.update(argosLog=1, creator=1)
                        if log == "proof": f["proof"] = 1; inv.append("photo")
                        puz = PUZ[(i // 5) % 4]
                        if repv == "c-green": puz = "green" if puz in ("none", "green") else "both"
                        if puz in ("blind", "both"): f["blind"] = 1
                        if puz in ("green", "both"): f.update(green=1, board=1)
                        if repv.endswith("bribe"): f["bribe"] = 1
                        else: f["refused"] = (i % 2)
                        rep = repv[0]
                        p = PROM[(i // 7) % 4]
                        if p: f["prom"] = p
                        mo = MONEY[(i // 11) % len(MONEY)]
                        if mo == "given": f.update(bagTaken=1, bagGiven=1)
                        elif mo == "left": f.update(bagTaken=1, bagLeft=1)
                        elif mo.startswith("maria"):
                            f.update(bagTaken=1, moneyM=1, bagGiven=1, toldL=(i % 2))
                            if mo != "maria-not": f["mGot"] = 1
                            if mo == "maria-meds": f["meds"] = 1
                        elif mo.startswith("stole"):
                            f.update(bagTaken=1, stole=1, bagGiven=1)
                            if mo == "stole-confess": f["confess"] = 1
                            if mo == "stole-lie": f["lieL"] = 1
                        elif mo == "hasbag": f["bagTaken"] = 1; inv.append("bag")
                        if (i // 13) % 2: f["linked"] = 1
                        if (i // 17) % 2 and log != "none": f["argosCornered"] = 1
                        ans, hand = ANS[(i // 2 + half * 3) % len(ANS)]
                        cases.append({"id": f"{argos}/{mk or '-'}/{repv}/{'late' if late else 'ontime'}/{ans}-{hand}/{i}",
                                      "f": f, "inv": inv, "rep": rep, "ans": ans, "hand": hand,
                                      "dims": {"argos": argos, "mk": mk or "-", "rep": repv, "late": late, "prom": p or "-", "money": mo,
                                               "puz": puz, "log": log, "ans": ans, "hand": hand}})
                        i += 1
    # the clean nights: proof in the report, nothing to answer for
    for argos in ("advisor", "kill"):
        for mk in ("free", "confess", None):
            for repv in ("c-proof", "c-green", "c-conf"):
                if repv == "c-conf" and mk != "confess":
                    continue
                f = {"lit": 1, "argos": argos, "vitals": 1, "refused": 1, "prom": "honest", "bagTaken": 1, "bagGiven": 1}
                inv = []
                if mk: f.update(mk=mk, hatch=1, hatchOpen=1, vaultIn=1)
                if mk == "confess": f["mConf"] = 1
                if repv == "c-proof": f.update(argosLog=1, creator=1, proof=1, linked=1, argosCornered=1); inv.append("photo")
                if repv == "c-green": f.update(green=1, board=1, blind=1)
                cases.append({"id": f"clean/{argos}/{mk or '-'}/{repv}", "f": f, "inv": inv, "rep": "c", "ans": "fix", "hand": "yes",
                              "dims": {"argos": argos, "mk": mk or "-", "rep": repv, "late": 0, "prom": "honest", "money": "given",
                                       "puz": "green" if repv == "c-green" else "none", "log": "proof" if repv == "c-proof" else "none",
                                       "ans": "fix", "hand": "yes"}})
    return cases


def _qa_near_dupes(sents):
    """Pairs of sentences in one card that say (almost) the same thing → list of (a, b)."""
    norm = [(s, re.sub(r"\W+", " ", s.lower()).strip()) for s in sents if len(s) > 30]
    out = []
    for i in range(len(norm)):
        for j in range(i + 1, len(norm)):
            a, b = norm[i][1], norm[j][1]
            if a == b or difflib.SequenceMatcher(None, a, b).ratio() > .9:
                out.append((norm[i][0], norm[j][0]))
    return out


QA_DUPES_OK = set()   # (none: the same sentence in two paragraphs of one card is a bug)


def _qa_markos_layout(g):
    """The Markos dialogue with all its choices (5–6): at 1280×800 the whole box fits without scrolling the page; at 390×844
    every choice is ≥ 44 px, inside the screen width, reachable by scrolling. Shots qa-markos-1280/390."""
    pg = g.page
    out = []
    for w, h in ((1280, 800), (390, 844)):
        pg.set_viewport_size({"width": w, "height": h})
        pg.evaluate(VAULT_BASE_JS, "advisor")
        pg.evaluate("() => { $('#end').classList.remove('show'); busy = false; window.scrollTo(0, 0); S.f.vitals = 1; S.f.hatchOpen = 1; "
                    "S.f.vaultIn = 1; S.f.mq = {how: 1, tests: 'jus', judge: 1}; delete S.f.mk; delete S.f.rep; goto('vault', 560, 430); markosTalk(); }")
        g.expect("opts")   # Ζ6: a fresh touch after the talk had begun — Markos's «↩» first
        pg.wait_for_timeout(700)
        m = pg.evaluate("() => { const d = $('#dlg').getBoundingClientRect(); const o = [...document.querySelectorAll('#opts .opt')];"
                        "return {top: d.top, bot: d.bottom, ih: innerHeight, sy: scrollY, n: o.length, many: $('#opts').classList.contains('many'),"
                        "h: o.map(b => Math.round(b.getBoundingClientRect().height)), r: Math.max(...o.map(b => b.getBoundingClientRect().right)),"
                        "sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth}; }")
        print(f"  [qa] markos choices at {w}: {m['n']} options, box {m['top']:.0f}–{m['bot']:.0f} of {m['ih']}, scrollY {m['sy']}, heights {m['h']}")
        if m["n"] < 5 or not m["many"]:
            raise TestFailure(f"qa: the Markos test state should offer 5+ choices marked .many ({m})")
        if w == 1280 and (m["sy"] > 0 or m["bot"] > m["ih"] or m["top"] < 0):
            raise TestFailure(f"qa: at 1280×800 Markos's choices still scroll the page ({m})")
        if min(m["h"]) < 44 or m["r"] > m["cw"] + .5 or m["sw"] > m["cw"]:
            raise TestFailure(f"qa: at {w} a Markos choice is too small or overflows ({m})")
        pg.screenshot(path=str(SHOTS / f"qa-markos-{w}.png"))
        out.append(m)
    pg.set_viewport_size({"width": 1280, "height": 800})
    return out


def check_qa(g):
    """ΣΤ4: the full QA. (1) Every ending and judgement combination, driven through the real code: report() (its preface — the
    sold truth, or no proof at all with the purged / never-read log — and which options it offers), the chosen report's own
    effects, wrongs(), the answers fix / jus / den / mixed and Maria's hand yes / no by the rule of reckoning(), and ending():
    no exception or console error, #eT/#eV/#eP/#eL/#eD filled, the title and v-class of the verdict, nothing like undefined /
    NaN / null / [object / ${ / empty paragraph / double space, no sentence said twice on one card, Markos never walks free (his
    fate is always the «ΜΕΤΑΦΟΡΑ» or the old-save line), the hook last; every value of every input used and all three verdicts
    reached; a summary table. (2) Every player-facing string — the Greek literals of js/*.js, index.html, and all the text the
    endings above rendered — through the text rules: no Latin letter inside a Greek word, final sigma, an accent on every word
    of two syllables or more, no doubled word, final ν of την/τη/στην/μη(ν), no space before punctuation, no double space, no
    blood/gore word, one spelling of «κυρα-Μαρία». (3) Markos's 5–6 choices fit 1280×800 without scrolling; ≥ 44 px at 390."""
    pg = g.page
    # (2a) static first — cheap and independent of the page
    n, probs = qa_static_scan()
    print(f"  [qa] static text scan: {n} strings, {len(probs)} problems")
    for p in probs[:40]:
        print(f"        {p}")
    if probs:
        raise TestFailure(f"qa: {len(probs)} text problems in the sources (first: {probs[0]})")
    # (1) the endings
    cases = _qa_cases()
    res = []
    for k in range(0, len(cases), 40):
        res += pg.evaluate(QA_RUN_JS, [{kk: c[kk] for kk in ("id", "f", "inv", "rep", "ans", "hand")} for c in cases[k:k + 40]])
    fails, seen_v, table = [], {}, {}
    cover = {}
    dyn_texts = set()
    for c, r in zip(cases, res):
        cid = c["id"]
        if r.get("err"):
            fails.append(f"{cid}: exception {r['err'][:200]}"); continue
        if not r.get("picked"):
            fails.append(f"{cid}: the report does not offer «{c['rep']}» ({r.get('repOpts')})"); continue
        v = r["v"]
        seen_v[v] = seen_v.get(v, 0) + 1
        for dk, dv in c["dims"].items():
            cover.setdefault(dk, set()).add(str(dv))
        key = (c["dims"]["argos"], c["dims"]["mk"], c["dims"]["rep"])
        table.setdefault(key, set()).add(v)
        if r["cls"] != f"card v-{v}" or r["eT"] != EXPECTED_TITLE[v] or not r["show"] or r["verdict"] != v:
            fails.append(f"{cid}: card {r['cls']!r} / title {r['eT']!r} / shown {r['show']} for verdict {v}")
        if not (r["eT"] and r["eV"] and r["eL"] and r["eP"] and r["eD"]) or r["bars"] != 3:
            fails.append(f"{cid}: an empty part of the card (eT/eV/eL/eP/eD/bars) {[bool(r[x]) for x in ('eT', 'eV', 'eL', 'eP', 'eD')]} {r['bars']}")
        if any(not p.strip() for p in r["eP"]) or any(not d.strip() for d in r["eD"]) or any(not a.strip() or not b.strip() for a, b in r["eR"]):
            fails.append(f"{cid}: an empty paragraph / list item on the card")
        if len(r["eR"]) != len(r["wrongs"]):
            fails.append(f"{cid}: {len(r['wrongs'])} wrongs but {len(r['eR'])} lines in «Μπροστά στη συνείδησή του»")
        texts = [r["eT"], r["eV"], r["eL"], *r["eP"], *r["eD"], *[x for p in r["eR"] for x in p], r["repT"], *r["repPre"], *r["repOpts"],
                 *[x for w in r["wrongs"] for x in w]]
        for t in texts:
            if QA_BAD.search(t):
                fails.append(f"{cid}: «{QA_BAD.search(t).group()}» in «{t[:90]}»")
            if re.search(r"\S  +\S", t):
                fails.append(f"{cid}: double space in «{t[:90]}»")
            dyn_texts.add(t)
        # no sentence twice on one card
        sents = [s for t in [r["eV"], r["eL"], *r["eP"]] for s in QA_SENT.split(t)]
        for a, b in _qa_near_dupes(sents):
            if (a, b) not in QA_DUPES_OK:
                fails.append(f"{cid}: the same sentence twice on the card: «{a[:70]}» / «{b[:70]}»")
        # Markos never walks free: the fate paragraph is always the transfer (or, with no decision, the old-save line)
        fate = [p for p in r["eP"] if "αίθουσα Β′" in p or "Τον Μάρκο Αλεξίου κανείς" in p]
        if len(fate) != 1 or (c["dims"]["mk"] != "-" and "ΜΕΤΑΦΟΡΑ" not in fate[0]):
            fails.append(f"{cid}: Markos's fate paragraph missing / wrong ({fate})")
        if re.search(r"Μάρκος (βγήκε|ελευθερώθηκε|περπάτησε έξω)|ο Μάρκος ήταν ελεύθερος", " ".join(r["eP"])):
            fails.append(f"{cid}: the epilogue lets Markos walk free")
        if "Κάβο Ντόρο" not in r["eP"][-1]:
            fails.append(f"{cid}: the Κάβος Ντόρο hook is not the last line")
        # the report's preface follows the proof
        f = c["f"]
        none = not f.get("proof") and not f.get("mConf") and not f.get("green")
        # Ζ7 (SCENARIO Κ.1): the report opens with the sheet on the café's table (or the harbour master's message) — exactly these lines,
        # then the preface proper
        intro = list(r["repPre"])
        if len(intro) < len(r["vlaPre"]) or intro[:len(r["vlaPre"])] != r["vlaPre"] or not any("ΛΙΜΕΝΑΡΧΕΙΟ ΣΥΡΟΥ" in x for x in intro[:1]):
            fails.append(f"{cid}: the report should open with the harbour master's call ({intro[:2]})")
        intro = intro[len(r["vlaPre"]):]
        while intro and intro[0] in REP_INTRO:
            intro.pop(0)
        pre = " ".join(intro)
        if f.get("bribe"):
            if not pre.startswith("Η αλήθεια είναι ακόμα εκεί"):
                fails.append(f"{cid}: report preface for a sold truth {pre!r}")
        elif none:
            want = "σβήστηκαν μπροστά στα μάτια σου" if f.get("argosLog") else "Δεν διάβασες ποτέ τα αρχεία"
            if "τίποτα να το αποδείξεις" not in pre or want not in pre:
                fails.append(f"{cid}: report preface without proof {pre!r}")
        elif pre:
            fails.append(f"{cid}: report preface claims something with proof in hand {pre!r}")
        if any(o.startswith("Όλη την αλήθεια") for o in r["repOpts"]) == bool(f.get("bribe") or none):
            fails.append(f"{cid}: the truthful report offered/withheld wrongly ({len(r['repOpts'])} options)")
    print(f"  [qa] endings: {len(res)} combinations, verdicts {seen_v}")
    print("  [qa] ΑΡΓΟΣ   Μάρκος  αναφορά   → ετυμηγορίες")
    for key in sorted(table):
        print(f"        {key[0]:8} {key[1]:8} {key[2]:9} → {', '.join(sorted(table[key]))}")
    print("  [qa] coverage: " + "; ".join(f"{k}={sorted(v)}" for k, v in cover.items()))
    if set(seen_v) != {"clean", "forgiven", "lost"}:
        fails.append(f"not every verdict reached: {seen_v}")
    need = {"argos": {"restore", "kill", "advisor"}, "mk": {"free", "confess", "leave", "-"}, "late": {"0", "1"},
            "rep": {"a", "b", "c-proof", "c-conf", "c-green", "a-bribe", "b-bribe"}, "prom": {"-", "yes", "honest", "harsh"},
            "puz": {"none", "blind", "green", "both"}, "log": {"none", "log", "proof"}, "ans": {"fix", "jus", "den", "mix"}, "hand": {"yes", "no"},
            "money": {"given", "left", "maria-got", "maria-meds", "maria-not", "stole", "stole-confess", "stole-lie", "hasbag", "none"}}
    for k, vals in need.items():
        if not vals <= cover.get(k, set()):
            fails.append(f"coverage: {k} never took {sorted(vals - cover.get(k, set()))}")
    # (2b) the same text rules on everything the endings rendered
    dprobs = []
    for t in sorted(dyn_texts):
        dprobs += _qa_text_rules("ending", t)
    print(f"  [qa] rendered ending text: {len(dyn_texts)} distinct strings, {len(dprobs)} problems")
    fails += dprobs[:20]
    if fails:
        for x in fails[:30]:
            print(f"        {x}")
        raise TestFailure(f"qa: {len(fails)} problems (first: {fails[0]})")
    # one card of each verdict, shot at both sizes (the text of the card, not the frame)
    for v, cid in (("clean", "clean/advisor/confess/c-conf"), ("forgiven", None), ("lost", None)):
        c = next(c for c, r in zip(cases, res) if (cid and c["id"] == cid) or (not cid and r.get("v") == v))
        pg.evaluate(QA_RUN_JS, [{kk: c[kk] for kk in ("id", "f", "inv", "rep", "ans", "hand")}])
        pg.evaluate("() => $('#end').classList.add('show')")
        for w, h in ((1280, 800), (390, 844)):
            pg.set_viewport_size({"width": w, "height": h})
            pg.wait_for_timeout(150)
            pg.screenshot(path=str(SHOTS / f"qa-end-{v}-{w}.png"))
        pg.set_viewport_size({"width": 1280, "height": 800})
        pg.evaluate("() => $('#end').classList.remove('show')")
    # (3) Markos's choices
    _qa_markos_layout(g)


# --- ΣΤ5: the rhythm of dread, the clock's fairness, the second-level hints --------------------------------------------
# Ζ3: an optional 6th/7th argument puts the night in a phase (js/cycle.js) that began at the clock t0 — the beats are bound to phases now
TNS_SETUP_JS = """([sc, x, y, t, fl, ph, t0]) => { next = null; busy = false; cuClose(1); document.querySelectorAll('.ov.show').forEach(o => o.classList.remove('show'));
  Object.assign(S.f, fl || {}); if (ph) { S.t = t0 || t; CYC.go(ph, {quiet: 1}); } S.t = t; clock(); goto(sc, x, y); }"""


def _tns_said(g, limit=30):
    """click through a beat's dialogue (a click per line), returning every line shown"""
    said = []
    for _ in range(limit):
        s = g.state()
        if s != "more":
            return said, s
        said.append(g.page.inner_text("#txt"))
        g.page.click("#dlg")
    raise TestFailure("tension: a beat's dialogue did not end")


def _tns_shot(g, name):
    pg = g.page
    for w, h in ((1280, 800), (390, 844)):
        pg.set_viewport_size({"width": w, "height": h})
        pg.wait_for_timeout(250)
        if pg.evaluate("() => document.documentElement.scrollWidth > document.documentElement.clientWidth"):
            g.errors.append(f"tension: horizontal overflow at {w}px on {name!r}")
        pg.screenshot(path=str(SHOTS / f"tension-{name}-{w}.png"))
    pg.set_viewport_size({"width": 1280, "height": 800})


def check_tension(g):
    """ΣΤ5 (see the module docstring): beats, gutter / reduced motion, whispers, the clock, the nod, the hints, the clock's costs."""
    pg = g.page
    SHOTS.mkdir(exist_ok=True)
    intro = pg.inner_text("#start .sample.intro")
    if "60–75 λεπτά" not in intro:
        raise TestFailure(f"tension: the title does not state the measured duration ({intro!r})")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    st = lambda: pg.evaluate("() => TNS.state()")
    # 0. the quiet opening: no beat, whispers rare, nothing near
    q = pg.evaluate("() => ({p: TNS.phase(), n: TNS.near(), gaps: [...Array(40)].map(() => TNS.gap())})")
    if q["p"] != "0.Π" or q["n"] != 0 or min(q["gaps"]) < 20 or st()["fired"]:
        raise TestFailure(f"tension: the opening should be quiet ({q}, {st()})")
    # 1. a second look is free, a first one costs a minute; a walk costs 3′ (+1′ the exit)
    t0 = pg.evaluate("() => S.t")
    g.hit("plaque")
    t1 = pg.evaluate("() => S.t")
    g.hit("plaque")
    t2 = pg.evaluate("() => S.t")
    g.go("toTower", "Ο κάβος")
    t3 = pg.evaluate("() => S.t")
    if (t1 - t0, t2 - t1, t3 - t2) != (1, 0, 4):
        raise TestFailure(f"tension: clock costs (first look, second look, walk) = {(t1 - t0, t2 - t1, t3 - t2)}, want (1, 0, 4)")
    # 2. the hints: none at first; after 14 game minutes on the same goal a plainer thought in «Σημειώσεις», announced once
    pg.evaluate(TNS_SETUP_JS, ["harbor", 400, 450, 134, {}])
    g.expect("idle")
    if pg.evaluate("() => TNS.hint()"):
        raise TestFailure("tension: a second-level hint before the player is stuck")
    pg.evaluate("() => { S.t += 15; idle(); }")
    pg.wait_for_function("() => document.getElementById('st').textContent.includes('Σημειώσεις')", timeout=3000)
    pg.click("#bNotes")
    pg.wait_for_selector("#nts.show")
    nh = pg.evaluate("() => ({h: document.getElementById('nhint').hidden, t: document.getElementById('nhint').textContent, g: document.getElementById('ngoal').textContent})")
    if nh["h"] or "κυρα-Μαρία" not in nh["t"]:
        raise TestFailure(f"tension: «Σημειώσεις» should show the second-level hint ({nh})")
    _tns_shot(g, "hint")
    pg.click('#nts [data-close="nts"]')
    # 3. the beats wait for idle: not under an overlay, a close-up or a dialogue; not after the lamp or 03:40
    base = {"maria": 1, "unlocked": 1, "log": 1, "argosLog": 1}
    pg.evaluate(TNS_SETUP_JS, ["tower", 300, 446, 172, dict(base, tb={"voice": 1}), "2.Σ", 170])   # Ζ3: the first half of 2.Σ
    g.expect("idle")
    for label, pre, post in (("an overlay", "$('#nts').classList.add('show')", "$('#nts').classList.remove('show')"),
                             ("a dialogue", "say([['', 'Δοκιμή.']])", "next = null; busy = false; idle()"),
                             ("a close-up", "cuOpen('argos')", "cuClose(1)"),
                             ("the lamp", "S.f.lit = 1", "delete S.f.lit"),
                             ("03:40", "S.f.late = 2", "delete S.f.late")):
        if pg.evaluate(f"() => {{ {pre}; delete S.f.tb.voice; TNS.idle(); const r = !!S.f.tb.voice; S.f.tb.voice = 1; {post}; return r; }}"):
            raise TestFailure(f"tension: a beat fired under {label}")
        g.expect("idle")
    # 4. the voice message (02:38, outdoors, after the log): once, free, a click per line, with its note; Enter moves it on too
    tv = pg.evaluate("() => S.t")
    pg.evaluate("() => { delete S.f.tb.voice; idle(); }")
    said, end = _tns_said(g)
    if not any("Εμείς προσέχουμε" in x for x in said) or end != "idle" or pg.evaluate("() => S.t") != tv:
        raise TestFailure(f"tension: the voice message did not play / cost time ({said}, {end})")
    if not pg.evaluate("() => S.notes.some(n => n.includes('Εμείς προσέχουμε'))"):
        raise TestFailure("tension: the voice message left no note")
    pg.evaluate("() => { delete S.f.tb.voice; idle(); }")
    pg.wait_for_function("() => document.getElementById('dlg').dataset.st === 'line'")
    _tns_shot(g, "voice")
    first = pg.inner_text("#txt")
    pg.focus("#dlg")
    pg.keyboard.press("Enter")
    pg.wait_for_function("t => document.getElementById('txt').textContent !== t", arg=first, timeout=3000)
    _tns_said(g)
    pg.evaluate("() => idle()")
    if g.state() != "idle":
        raise TestFailure("tension: a beat fired twice")
    # 5. the steps behind him (02:52, outdoors) — four footsteps behind Aris, then the lines
    s0 = pg.evaluate("() => SND.foleyStats().steps")
    # Ζ3: never in a breath, nor before the last third of 1.Σ (the clock towards its soft limit, 02:48)
    base = dict(base, metN=1)   # Ζ4: Κ1.Σ13 — the steps come once Nikos is found
    pg.evaluate(TNS_SETUP_JS, ["beach", 400, 440, 150, base, "1.Σ", 140])
    g.expect("idle")
    if pg.evaluate("() => { delete S.f.tb.steps; S.t = 164; CYC.go('1.Α', {quiet: 1}); TNS.idle(); const r = !!S.f.tb.steps || busy; return [r, CYC.wh()]; }") != [False, 0]:
        raise TestFailure("tension: a beat (or whispers) in a breath")
    pg.evaluate(TNS_SETUP_JS, ["beach", 400, 440, 163, base, "1.Σ", 140])
    said, _ = _tns_said(g)
    pg.wait_for_timeout(2200)
    s1 = pg.evaluate("() => SND.foleyStats().steps")
    if not any("Στον ίδιο ρυθμό" in x for x in said) or s1 - s0 < 4:
        raise TestFailure(f"tension: the steps beat ({said}, {s1 - s0} steps)")
    # 6. the screen that measures him (03:02, inside): ΑΡΓΟΣ's close-up, his pulse, the lullaby line
    pg.evaluate(TNS_SETUP_JS, ["inside", 300, 440, 186, base, "2.Σ", 170])   # Ζ3: the last third of 2.Σ
    pg.wait_for_function("() => document.getElementById('dlg').dataset.st === 'line'")
    pg.click("#dlg")
    pg.wait_for_function("() => document.getElementById('txt').textContent.includes('Παλμός')")
    if pg.evaluate("() => cuKind()") != "argos":
        raise TestFailure("tension: the measuring beat should open ΑΡΓΟΣ's screen")
    pg.wait_for_timeout(600)
    _tns_shot(g, "knows")
    said, _ = _tns_said(g)
    if not any("Εγώ προσέχω" in x for x in said):
        raise TestFailure(f"tension: the measuring beat ({said})")
    pg.wait_for_function("() => !cuIsOpen()", timeout=5000)
    # 7. 03:25 — the engine and the lantern's gutter (two dips; a single dim under reduced motion)
    pg.evaluate(TNS_SETUP_JS, ["harbor", 400, 450, 205, base, "4.Σ", 150])   # Ζ5: the deadline search is the last one (4.Σ); 900 s into it
    pg.evaluate("() => { S.cyc.rt = 900; }")
    pg.wait_for_function("() => document.getElementById('dlg').dataset.st === 'line'")
    an = pg.evaluate("() => { const c = document.querySelector('#stage.tflick canvas'); return c ? getComputedStyle(c).animationName : ''; }")
    if an != "tflick":
        raise TestFailure(f"tension: the lantern's gutter is not playing ({an!r})")
    _tns_shot(g, "engine")
    said, _ = _tns_said(g)
    if not any("Δεκαπέντε λεπτά" in x for x in said) or "phase" not in st() or st()["phase"] != "4.Σ":
        raise TestFailure(f"tension: the 03:25 beat ({said}, {st()})")
    pg.evaluate("() => OPT.set('motion', 'reduced')")
    pg.evaluate("() => { delete S.f.tb.engine; idle(); }")
    pg.wait_for_function("() => document.getElementById('dlg').dataset.st === 'line'")
    an = pg.evaluate("() => { const c = document.querySelector('#stage.tflick canvas'); return c ? getComputedStyle(c).animationName : ''; }")
    if an != "tdim":
        raise TestFailure(f"tension: under reduced motion the gutter should be one slow dim ({an!r})")
    _tns_said(g)
    pg.evaluate("() => OPT.set('motion', 'full')")
    # 8. the whispers come closer; 03:33 whispers the last minutes; the clock's last seven minutes
    w = pg.evaluate("() => { const a = TNS.near(), g = [...Array(40)].map(() => TNS.gap()); return {a, gmax: Math.max(...g)}; }")
    if not (w["a"] > .7 and w["gmax"] < min(q["gaps"])):   # closer, and always sooner than the quiet opening (Ζ3: the pulse's density)
        raise TestFailure(f"tension: the whispers should be near and frequent at 03:25 ({w})")
    pg.evaluate("() => { S.t = 212; tick(1); }")
    pg.wait_for_function("() => document.getElementById('wh').textContent.includes('Επτά λεπτά')", timeout=5000)
    if not pg.evaluate("() => document.getElementById('clk').classList.contains('crit')"):
        raise TestFailure("tension: the clock should be .crit in the last seven minutes")
    # 9. the captain's nod to the blind spot, when he gets his bag back
    pg.evaluate("() => { S.t = 180; clock(); Object.assign(S.f, {cave: 1, metN: 1, prom: 'honest', bagTaken: 1}); delete S.f.noAis; give('bag'); }")
    pg.evaluate(TNS_SETUP_JS, ["cave", 300, 450, 180, {}])
    g.expect("idle")
    g.use("bag", "lef")
    if not pg.evaluate("() => S.f.noAis === 1 && S.notes.some(n => n.includes('δεν είχε ποτέ πομπό'))"):
        raise TestFailure("tension: Lefteris's nod towards the blind spot (S.f.noAis, note) missing")
    print(f"  [tension] beats fired: {[b['id'] for b in st()['fired']]}; steps +{s1 - s0}; whispers near {w['a']:.2f}")


def run_tension(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "tension", check_tension)


def run_qa(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "qa", check_qa)


# --- Ζ1: dialogue that never holds the player (--only walkaway) ---------------------------------------------------------
WALK_INIT_JS = "window.__FAROS_HOLD = 0;"   # the real timing: lines move on by themselves (registered after HOLD_JS, so it wins)
DLG_JS = """() => ({st: document.querySelector('#dlg').dataset.st, sub: document.querySelector('#sub').classList.contains('on'),
  txt: document.querySelector('#txt').textContent, key: DLC ? DLC.key : null, kind: DLC ? DLC.kind : null,
  pend: [...PEND.keys()], dl: JSON.parse(JSON.stringify(S.f.dl || {})), walking: !!document.querySelector('#hero.walking'),
  hx: Math.round(hx), opts: document.querySelectorAll('#opts .opt').length})"""


FREE_GROUND_JS = """([x0, y0]) => { const H = hsList(), far = 90; let best = null;
  for (let y = 380; y <= 490; y += 6) for (let x = 20; x <= 780; x += 8) {
    if (!NAV.free(S.scene, x, y) || H.some(h => x > h.r[0] - 14 && x < h.r[0] + h.r[2] + 14 && y > h.r[1] - 14 && y < h.r[1] + h.r[3] + 14)) continue;
    if (Math.hypot(x - hx, y - hy) < far) continue;
    const d = Math.hypot(x - x0, y - y0); if (!best || d < best[2]) best = [x, y, d]; }
  return best ? [best[0], best[1]] : [x0, y0]; }"""


def check_walkaway(g, touch=False):
    """Ζ1 (PROGRESS.md §0 Γ): lines run by themselves (no click: a talk with no question ends within its computed time); Aris walks
    while a cinematic plays and the line goes on; a click/tap on the ground in the middle of a talk makes it vanish at once and Aris
    walks; the next touch of the same person resumes it — the «↩» line, then the first unsaid line — and its done() (the fuse) runs only
    then; a waiting question (Nikos's promise) is never answered by walking away, comes back with its «↺» line and waits again; a
    passive close-up closes on a click outside it and takes its talk along; a tap on the subtitle hurries it. Desktop (mouse) and
    390×844 touch. Shots walkaway-*-1280.png / -390.png."""
    pg = g.page
    tag = "390" if touch else "1280"
    cdp = g.ctx.new_cdp_session(pg) if touch else None
    pg.evaluate(WALK_INIT_JS)

    def st():
        return pg.evaluate(DLG_JS)

    def touch_ev(kind, x, y):
        pts = [] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1}]
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": pts})

    def press_at(x, y):
        if touch:
            touch_ev("touchStart", x, y)
            pg.wait_for_timeout(50)
            touch_ev("touchEnd", x, y)
            pg.wait_for_timeout(450)   # past the double-tap window: the next tap is a fresh tap
        else:
            pg.mouse.click(x, y)

    def ground(x, y):
        """click/tap the ground near scene point (x, y), away from every hotspot — walking away"""
        if pg.evaluate("() => !cuIsOpen() && document.getElementById('stage').classList.contains('cu-cam')"):
            pg.wait_for_selector("#stage:not(.cu-cam)", timeout=4000)
            pg.wait_for_timeout(150)
        p = pg.evaluate(FREE_GROUND_JS, [x, y])
        cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, p)
        press_at(cx, cy)

    def touch_hs(hid):
        if pg.evaluate("() => !cuIsOpen() && document.getElementById('stage').classList.contains('cu-cam')"):
            pg.wait_for_selector("#stage:not(.cu-cam)", timeout=4000)   # the camera coming back out of a close-up
            pg.wait_for_timeout(150)
        b = pg.locator(f'#hs [data-h="{hid}"]').bounding_box()
        if not b:
            raise TestFailure(f"walkaway: hotspot {hid} not on screen")
        press_at(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)

    def hurry():
        """tap the subtitle (or the strip) — it only hurries the line"""
        if pg.evaluate("() => document.querySelector('#sub').classList.contains('on')"):
            b = pg.locator("#sub").bounding_box()
            press_at(b["x"] + 8, b["y"] + 6)
        else:
            b = pg.locator("#dlg").bounding_box()
            press_at(b["x"] + 6, b["y"] + 6)

    def until(cond, what, limit=40, hurry_on=True):
        for _ in range(limit):
            s = st()
            if cond(s):
                return s
            if hurry_on and s["st"] == "line":
                hurry()
            pg.wait_for_timeout(120)
        raise TestFailure(f"walkaway ({tag}): {what} never came ({st()})")

    def settle():
        pg.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)
        pg.wait_for_timeout(300)

    def cu_clear(name):
        """in a close-up the subtitle never covers the caption (or sits where the caption has stepped aside); shot"""
        r = pg.evaluate("""() => { const a = document.querySelector('#sub').getBoundingClientRect(), c = document.querySelector('#cu .cu-sub'),
          b = c.getBoundingClientRect(), op = +getComputedStyle(c).opacity, hit = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          return {hit: hit && op > .05 && !!c.textContent, sub: document.querySelector('#sub').classList.contains('on')}; }""")
        if not r["sub"] or r["hit"]:
            raise TestFailure(f"walkaway ({tag}): in the {name} close-up the subtitle covers the caption ({r})")
        shot("cu-" + name)

    def shot(name):
        SHOTS.mkdir(exist_ok=True)
        pg.screenshot(path=str(SHOTS / f"walkaway-{name}-{tag}.png"))

    pg.click("#bNew") if not touch else pg.locator("#bNew").tap()
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_timeout(400)
    print(f"  [walkaway {tag}] step 1")
    # 1. a cinematic (the opening, nothing behind it) goes on while Aris walks; no line waits for a click
    s0 = st()
    if s0["st"] != "line" or not s0["sub"] or s0["key"] is not None:
        raise TestFailure(f"walkaway ({tag}): the opening should be a running subtitle with no owner ({s0})")
    first = s0["txt"]
    ground(640, 462)
    pg.wait_for_timeout(200)
    s1 = st()
    if not s1["walking"] or s1["st"] != "line":
        raise TestFailure(f"walkaway ({tag}): Aris should walk while the opening goes on ({s1})")
    shot("opening")
    # nothing clicked: the first line moves on by itself within its computed time
    ms = pg.evaluate("t => lineMs(t)", first)
    t0 = time.time()
    pg.wait_for_function("t => document.querySelector('#txt').textContent !== t", arg=first, timeout=ms + 4000)
    took = (time.time() - t0) * 1000
    print(f"  [walkaway {tag}] the first line moved on by itself after ~{took:.0f} ms (computed {ms} ms)")
    if took > ms + 3000:
        raise TestFailure(f"walkaway ({tag}): the line took {took:.0f} ms, computed {ms}")
    until(lambda s: s["st"] == "idle", "the end of the opening")
    settle()
    print(f"  [walkaway {tag}] step 2")
    # 2. a talk with no question ends by itself (no click at all) — the crate: its lines' time, then idle
    touch_hs("crate")
    s = until(lambda s: s["st"] == "line", "the crate's first line", hurry_on=False)
    total = pg.evaluate("() => DLC.lines.reduce((a, l) => a + lineMs(l[1]), 0)")
    t0 = time.time()
    pg.wait_for_function("() => document.querySelector('#dlg').dataset.st === 'idle'", timeout=total + 6000)
    took = (time.time() - t0) * 1000
    print(f"  [walkaway {tag}] the crate's talk ended by itself in ~{took:.0f} ms (computed {total} ms)")
    if took < total * .5:
        raise TestFailure(f"walkaway ({tag}): the crate's talk ended too soon ({took:.0f} < {total})")
    g.require_item("lantern")
    settle()
    print(f"  [walkaway {tag}] step 3")
    # 3. Kyra-Maria: walk away in the middle → gone at once, Aris walks; come back → «↩» and the first unsaid line
    touch_hs("maria")
    until(lambda s: s["st"] == "line" and s["key"] == "harbor:maria", "Maria's talk", hurry_on=False)
    pg.wait_for_timeout(200)
    hurry()
    hurry()
    pg.wait_for_function("() => DLC && DLC.cur >= 2", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => S.f.maria || S.notes.length") or "Κάποιος στο λιμάνι" not in pg.evaluate("() => goal()"):
        raise TestFailure(f"walkaway ({tag}): what Maria tells must not be known (goal, notes) before she has told it")
    shot("talk")
    orig = pg.evaluate("() => DLC.lines.map(l => l[1])")
    ground(700, 470)
    pg.wait_for_timeout(120)
    s = st()
    if s["sub"] or s["st"] != "idle" or "harbor:maria" not in s["pend"] or not s["walking"]:
        raise TestFailure(f"walkaway ({tag}): a click on the ground should end Maria's talk at once and walk ({s})")
    kept = [l[1] for l in s["dl"].get("harbor:maria", {}).get("lines", [])]
    cut = len(orig) - len(kept)
    if not kept or not 0 < cut < len(orig) or kept != orig[cut:]:
        raise TestFailure(f"walkaway ({tag}): the save should keep Maria's unsaid lines ({s['dl']})")
    settle()
    shot("away")
    touch_hs("maria")
    s = until(lambda s: s["st"] == "line" and s["key"] == "harbor:maria", "Maria again", hurry_on=False)
    if "Έφυγες σαν τον Νίκο" not in s["txt"]:
        raise TestFailure(f"walkaway ({tag}): Maria should take it up with her «↩» line, said {s['txt']!r}")
    hurry()
    s = until(lambda s: s["txt"] != "" and "Έφυγες" not in s["txt"], "Maria's next line", hurry_on=False)
    if s["txt"] != orig[cut]:
        raise TestFailure(f"walkaway ({tag}): after «↩» Maria should go on from her first unsaid line {orig[cut]!r}, said {s['txt']!r}")
    s = until(lambda s: s["st"] in ("idle", "ask"), "the end of Maria's talk")
    if s["st"] == "ask":   # Ζ4: Π2 ends with «a coffee first?» — answered here (its waiting is checked in --only k1)
        loc = pg.locator("#opts .opt", has_text=OPT["coffeeLater"])
        loc.tap() if touch else loc.click()
        until(lambda s: s["st"] == "idle", "Maria's answer")
    if pg.evaluate("() => PEND.size || Object.keys(S.f.dl || {}).length"):
        raise TestFailure(f"walkaway ({tag}): a finished talk should leave nothing pending ({st()})")
    settle()
    print(f"  [walkaway {tag}] step 4")
    # 4. a passive close-up closes on a click outside it and takes its talk along; the next touch picks it up
    touch_hs("plaque")
    pg.wait_for_selector('#cu.ready[data-cu="stone"]')
    until(lambda s: s["st"] == "line", "the monument's text", hurry_on=False)
    pg.wait_for_timeout(300)
    cu_clear("stone")
    if not touch:   # Enter / Space hurry a line in a passive close-up too
        t0 = st()["txt"]
        pg.keyboard.press("Enter")
        pg.wait_for_timeout(150)
        if st()["txt"] == t0 or not pg.evaluate("() => cuKind() === 'stone'"):
            raise TestFailure(f"walkaway ({tag}): Enter should hurry the monument's line ({st()})")
    if touch:
        b = pg.locator("#cu .cu-bar.t").bounding_box()
        press_at(b["x"] + b["width"] * .7, b["y"] + b["height"] / 2)   # the letterbox, outside the stone
    else:
        # the page outside the stage (the dark margin beside it)
        r = pg.evaluate("() => { const R = document.querySelector('#stage').getBoundingClientRect(); return [R.left, R.top, R.height]; }")
        if r[0] < 12:
            raise TestFailure(f"walkaway ({tag}): no page margin beside the stage at 1280 ({r})")
        pg.mouse.click(r[0] / 2, r[1] + r[2] / 2)
    pg.wait_for_selector("#cu:not(.on)", timeout=4000)
    s = st()
    if s["sub"] or "harbor:plaque" not in s["pend"]:
        raise TestFailure(f"walkaway ({tag}): closing the close-up should take its talk along and keep it ({s})")
    settle()
    touch_hs("plaque")
    pg.wait_for_selector('#cu.art[data-cu="stone"]')
    until(lambda s: s["st"] == "idle", "the monument's text, resumed")
    pg.wait_for_selector("#cu:not(.on)", timeout=6000)   # a passive close-up ends with its talk
    settle()
    print(f"  [walkaway {tag}] step 5")
    # 5. the cave (Ζ4: Κ1.Σ11): Nikos's talk (owned by him: a dark moment, then his lines) cut, saved, reloaded and resumed — the «↩»,
    #    then exactly the unsaid lines; the fuse only once they are really over; then his question waits, walking away never answers
    #    it, it comes back with «↺» and waits again
    touch_hs("toBeach")
    # Ζ10 (Κριτής Ζ9ε3, μη-φραγμός 4): a deadline in wall time (it was 80 × 150 ms ≈ 12″ plus the evaluates, once too short under
    # load) and one more tap on the exit if he stands idle in the harbour for 3″ (the walk to the exit never started, e.g. the tap
    # landed while Π3 was taking the stage) — what is checked is the same: he gets to the beach, the lines on the way only hurried
    t_end, idle_since, retaps = time.time() + 45, None, 0
    while True:   # Π3 (the figure on the path) plays on the way — a cinematic; the tap hurries it
        if pg.evaluate("() => S.scene === 'beach' && !moving"):
            break
        s = st()
        if s["st"] == "line":
            hurry()
        idle_now = s["st"] == "idle" and pg.evaluate("() => S.scene === 'harbor' && !moving && !busy")
        idle_since = (idle_since or time.time()) if idle_now else None
        if idle_since and time.time() - idle_since > 3 and retaps < 1:
            retaps += 1
            idle_since = None
            print(f"  [walkaway {tag}] step 5: idle in the harbour — the exit tapped again")
            touch_hs("toBeach")
        if time.time() > t_end:
            raise TestFailure(f"walkaway ({tag}): never reached the beach ({st()})")
        pg.wait_for_timeout(150)
    settle()
    pg.evaluate("() => { S.f.oiled = 1; }")   # Ζ9γ1: the lantern already filled (the combination: --only combine, the paths)
    pg.locator('#inv [data-k="lantern"]').click() if not touch else pg.locator('#inv [data-k="lantern"]').tap()
    pg.wait_for_selector('#inv [data-k="lantern"].on')
    touch_hs("cave")
    pg.wait_for_function("() => S.scene === 'cave' && !document.querySelector('#stage.dark')", timeout=STEP_TIMEOUT)
    s = until(lambda s: s["st"] == "line" and s["key"] == "cave:nikos", "Nikos's first words", hurry_on=False)
    hurry()
    pg.wait_for_function("() => DLC && DLC.cur >= 1", timeout=STEP_TIMEOUT)
    ground(560, 470)
    pg.wait_for_timeout(120)
    s = st()
    if s["sub"] or "cave:nikos" not in s["pend"]:
        raise TestFailure(f"walkaway ({tag}): walking away from Nikos should end his talk at once ({s})")
    if g.has_item("fuse") or pg.evaluate("() => S.f.metN || 0"):
        raise TestFailure(f"walkaway ({tag}): Nikos's talk was cut before its end — the fuse must wait for it ({st()})")
    settle()
    # the cut survives a save and a reload: the unsaid lines themselves are in the save, replayed without the story function
    rest = pg.evaluate("() => (S.f.dl['cave:nikos'] || {}).lines || null")
    if not rest:
        raise TestFailure(f"walkaway ({tag}): the save should hold Nikos's unsaid lines ({st()['dl']})")
    rest = [l[1] for l in rest]
    pg.evaluate("() => save()")
    pg.reload()
    pg.wait_for_selector("#start.show")
    pg.evaluate(WALK_INIT_JS)
    pg.locator("#bCont").tap() if touch else pg.click("#bCont")
    pg.wait_for_selector("#start", state="hidden")
    settle()
    if pg.evaluate("() => PEND.size") or g.has_item("fuse"):
        raise TestFailure(f"walkaway ({tag}): after the reload nothing should be in memory, and no fuse yet ({st()})")
    touch_hs("nikos")
    said = []
    for _ in range(80):
        s = st()
        if s["st"] == "line" and (not said or said[-1] != s["txt"]):
            said.append(s["txt"])
        if s["st"] == "ask" and said:
            break
        if s["st"] == "line":
            hurry()
        pg.wait_for_timeout(120)
    if not said or not said[0].startswith("Γύρισες") or said[1:len(rest) + 1] != rest:
        raise TestFailure(f"walkaway ({tag}): after the reload Nikos should say «↩» and then exactly {rest}, said {said}")
    g.require_item("fuse")
    s = until(lambda s: s["st"] == "ask", "Nikos's question")
    shot("ask")
    pg.wait_for_timeout(int(pg.evaluate("() => lineMs('x'.repeat(200))")) + 500)   # a question never moves on by itself
    if st()["st"] != "ask" or pg.evaluate("() => S.f.n1 || null"):
        raise TestFailure(f"walkaway ({tag}): the question must wait for the player ({st()})")
    ground(560, 470)
    pg.wait_for_timeout(120)
    s = st()
    if s["opts"] or s["st"] != "idle" or pg.evaluate("() => S.f.n1 || S.f.prom || 0"):
        raise TestFailure(f"walkaway ({tag}): walking away must hide the question unanswered ({s})")
    settle()
    touch_hs("nikos")
    s = until(lambda s: s["st"] in ("line", "ask"), "Nikos asking again", hurry_on=False)
    if "Δεν μου απάντησες" not in s["txt"]:
        raise TestFailure(f"walkaway ({tag}): Nikos should ask again with «↺», said {s['txt']!r}")
    until(lambda s: s["st"] == "ask", "the question again")
    loc = pg.locator("#opts .opt", has_text=OPT["n1Know"])
    loc.tap() if touch else loc.click()
    until(lambda s: s["st"] == "line" and s["key"] == "cave:nikos", "Nikos's answer", hurry_on=False)
    if pg.evaluate("() => S.f.n1") != "know" or pg.evaluate("() => S.f.prom || null"):
        raise TestFailure("walkaway: the chosen answer was not recorded (or a promise was)")
    until(lambda s: s["st"] == "idle", "the end of Nikos's answer")
    settle()
    shot("done")
    # 6b. the subtitle in the other passive close-ups (the notes, the console): clear of the caption
    for name, js in (("wall", "() => storeWall()"), ("argos", "() => { cuOpen('argos'); say([['ΑΡΓΟΣ', 'Δεν βρέθηκαν αρχεία για το διάστημα 21:00–02:00. Η ανθρώπινη μνήμη είναι αναξιόπιστη μετά τις 02:00.']]); }")):
        pg.evaluate(js)
        pg.wait_for_selector(f'#cu.ready[data-cu="{name}"]')
        pg.wait_for_timeout(400)
        cu_clear(name)
        until(lambda s: s["st"] == "idle", f"the end of the {name} text")
        pg.wait_for_selector("#cu:not(.on)", timeout=6000)
        settle()
    # 6. a question with nobody behind it (like the phone, the report, the conscience): walking away sets it aside unanswered; once
    #    Aris has stood still for a moment it is asked again with its ↺ line, and waits again (a synthetic question, from the test)
    print(f"  [walkaway {tag}] step 6")
    pg.evaluate("""() => { window.__ans = 0; ask('', 'Μια ερώτηση χωρίς κανέναν πίσω της;', [{t: 'Ναι.', fn() { window.__ans = 1; }}, {t: 'Όχι.', fn() { window.__ans = 2; }}],
      null, {re: [['', 'Η ερώτηση ξαναγυρίζει.']]}); }""")
    s = until(lambda s: s["st"] == "ask" and s["key"] is None, "the keyless question", hurry_on=False)
    ground(300, 460)
    pg.wait_for_function("() => document.querySelector('#dlg').dataset.st === 'idle' && !!RE_Q", timeout=STEP_TIMEOUT)   # Ζ4 (review): the real state, not a fixed pause (CPU load)
    s = st()
    if s["opts"] or s["st"] != "idle" or pg.evaluate("() => window.__ans") or not pg.evaluate("() => !!RE_Q"):
        raise TestFailure(f"walkaway ({tag}): walking away should set the keyless question aside, unanswered ({s})")
    settle()
    s = until(lambda s: s["st"] in ("line", "ask") and "ξαναγυρίζει" in s["txt"], "the ↺ of the keyless question", limit=60, hurry_on=False)
    until(lambda s: s["st"] == "ask", "the keyless question again")
    loc = pg.locator("#opts .opt", has_text="Όχι.")
    loc.tap() if touch else loc.click()
    if pg.evaluate("() => window.__ans") != 2 or pg.evaluate("() => !!RE_Q"):
        raise TestFailure("walkaway: the keyless question's answer was not taken")
    # 7. Ζ5 — cycle 2 in the café (Ζ8α): Lefteris's first talk cut by a walk away vanishes; the next touch takes it up after his «↩»
    #    and only then runs its end (lefMet: S.f.lefC); his question («Τα είδες πουθενά;») is never answered by walking away (↺)
    print(f"  [walkaway {tag}] step 7")
    pg.evaluate("""() => { window.__FAROS_BREATH = 1e6; Object.assign(S.f, {maria: 1, coffee: 'later', unlocked: 1, metN: 1, n1: 'know', bagTaken: 1, bagLeft: 1, fuseIn: 1,
      power: 1, k1lit: 1, cafeIn: 1, cafe: 1, k1out: 1, k1wave: 1, argosMet: 1, lefIn: 1}); S.t = 170; CYC.go('2.Σ'); busy = false; goto('cafe', 360, 470); render(); idle(); }""")
    settle()
    touch_hs("lef")
    until(lambda s: s["st"] == "line" and s["key"] == "cafe:lef" and "Λιμεναρχείου" in s["txt"], "Lefteris's first words", hurry_on=False, limit=120)
    ground(620, 470)
    pg.wait_for_function("() => document.querySelector('#dlg').dataset.st === 'idle'", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => S.f.lefC") or not pg.evaluate("() => PEND.has('cafe:lef')"):
        raise TestFailure(f"walkaway ({tag}): Κ2.Σ12 — the cut talk should be kept, its end not run yet")
    settle()
    touch_hs("lef")
    until(lambda s: "Πού είχα μείνει" in s["txt"], "Lefteris's ↩", hurry_on=False, limit=120)
    until(lambda s: s["st"] == "ask" and "Τα είδες πουθενά" in s["txt"], "his question", limit=80)
    if not pg.evaluate("() => S.f.lefC === 1"):
        raise TestFailure(f"walkaway ({tag}): Κ2.Σ12 — the talk's end (lefMet) should run once it is heard")
    ground(620, 470)
    pg.wait_for_function("() => document.querySelector('#dlg').dataset.st === 'idle'", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => S.f.lefQ || S.f.lieL"):
        raise TestFailure(f"walkaway ({tag}): Κ2.Σ12 — walking away answered his question")
    settle()
    touch_hs("lef")
    until(lambda s: s["st"] == "ask" and "Δεν μου" in s["txt"], "his question again (↺)", limit=80)
    loc = pg.locator("#opts .opt", has_text="Όχι. Πουθενά.")
    loc.tap() if touch else loc.click()
    if pg.evaluate("() => S.f.lefQ") != "lie" or not pg.evaluate("() => S.f.lieL === 1"):
        raise TestFailure(f"walkaway ({tag}): Κ2.Σ12 — his answer was not taken")
    shot("k2-lef")
    # 8. Ζ6 — cycle 3 in the vault: «Ζωντανός» cut by a walk away and taken up with Markos's «↩» (its end — S.f.mSeen — only then);
    #    then «Υπάρχει τρόπος» and the topics; «Πρέπει να ανέβω.» → the decision is never answered by walking away (↺ on the next touch)
    print(f"  [walkaway {tag}] step 8")
    pg.evaluate("""() => { window.__FAROS_BREATH = 1e6; Object.assign(S.f, {k2lit: 1, argos: 'advisor', beam: 1, stCall: 1, vitals: 1, k3con: 1, hatch: 1, hatchOpen: 1, vaultIn: 1});
      S.t = 188; CYC.go('2.Τ', {quiet: 1}); CYC.go('3.Σ'); busy = false; goto('vault', 300, 440); render(); idle(); }""")
    settle()
    touch_hs("markos")
    until(lambda s: s["st"] == "line" and s["key"] == "vault:markos" and "Δεν είσαι εκείνος" in s["txt"], "Markos at the glass", hurry_on=False, limit=160)
    ground(250, 470)
    pg.wait_for_function("() => document.querySelector('#dlg').dataset.st === 'idle'", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => S.f.mSeen") or not pg.evaluate("() => PEND.has('vault:markos')"):
        raise TestFailure(f"walkaway ({tag}): Κ3.Σ6 — the cut talk should be kept, its end not run yet")
    settle()
    touch_hs("markos")
    until(lambda s: "Νόμιζα ότι σε φαντάστηκα" in s["txt"], "Markos's ↩", hurry_on=False, limit=160)
    until(lambda s: s["st"] == "ask" and "μόνο χρόνο" in s["txt"], "Κ3.Λ, then the topics", limit=200)
    if not pg.evaluate("() => S.f.mSeen === 1 && S.f.mHope === 1 && CYC.id() === '3.Α'"):
        raise TestFailure(f"walkaway ({tag}): Κ3.Σ6 → Κ3.Λ → 3.Α after the ↩")
    loc = pg.locator("#opts .opt", has_text="Πρέπει να ανέβω")
    loc.tap() if touch else loc.click()
    until(lambda s: s["st"] == "ask" and "Τι θα κάνεις μ' εμένα" in s["txt"], "Markos's question", limit=80)
    ground(250, 470)
    pg.wait_for_function("() => document.querySelector('#dlg').dataset.st === 'idle'", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => S.f.mk"):
        raise TestFailure(f"walkaway ({tag}): Κ3.Α — walking away decided for him")
    settle()
    touch_hs("markos")
    until(lambda s: s["st"] == "ask" and "Δεν μου απάντησες" in s["txt"], "the decision again (↺)", limit=80)
    loc = pg.locator("#opts .opt", has_text="Χωρίς όρους")
    loc.tap() if touch else loc.click()
    if pg.evaluate("() => S.f.mk") != "free":
        raise TestFailure(f"walkaway ({tag}): Κ3.Α — the answer was not taken")
    shot("k3-markos")
    print(f"  [walkaway {tag}] cut / ↩ / ↺ / close-up / fuse after the real end / keyless question set aside and asked again / Κ2.Σ12 in the café / Κ3 in the vault: ok")


def run_walkaway(browser, base_url, page_path, label):
    res = []
    for touch in (False, True):
        opts = TOUCH_CTX if touch else {"viewport": {"width": 1280, "height": 800}}
        def fn(g, touch=touch):
            g.ctx.add_init_script(WALK_INIT_JS)
            check_walkaway(g, touch=touch)
        res.append(_run_simple(browser, base_url, page_path, label, "walkaway-" + ("390" if touch else "1280"), fn, ctx_opts=opts))
    ok = all(r["ok"] for r in res)
    out = res[0]
    out["ok"] = ok
    out["errors"] = res[0]["errors"] + res[1]["errors"]
    if not res[1]["ok"]:
        out["fail"] = (out.get("fail") or "") + " | 390: " + str(res[1].get("fail"))
    out["path"] = "walkaway"
    out["secs"] = round(res[0]["secs"] + res[1]["secs"], 1)
    return out


# --- Ζ3: the cycle engine (--only cycles) --------------------------------------------------------------------------------
# js/cycle.js: S.cyc drives the clock (×1 / ×¼ / 0, soft limits, the jumps), the rain, the light, the pulse's entry codes, the
# whispers and the goal; a breath ends in its twist after ~2½′ and never later than 3′ (unless a question waits); saves moved to
# a new key. Run alone: --only cycles
CYC_GOALS = {   # docs/SCENARIO.md §10.1, word for word where the BRIDGE keeps them
    "0.Π": "Τι έγινε απόψε; Κάποιος στο λιμάνι θα ξέρει.",   # Ζ9β1
    "1.Σ": "Γιατί έσβησε ο φάρος; Πρέπει να ξανανάψει.",
    "1.Τ": "Δεν έσβησε μόνος του. Κάτι μέσα στον φάρο τον σβήνει. Τι;",
    "2.Α": "Η βροχή κόπασε. Ο φάρος γυρίζει. Λίγο να κάτσω.",
    "2.Λ": "Ο φάρος γυρίζει ξανά. Η κυρα-Μαρία φτιάχνει καφέ.",   # Ζ5
    "3.Λ": "Ο φάρος γυρίζει. Στις 07:12 ο ΑΡΓΟΣ σβήνει μόνος του. Λίγο ακόμα με τον Μάρκο.",   # Ζ6
    "3.Α": "Να ακούσω τον Μάρκο. Κι όταν είμαι έτοιμος, να του πω τι θα γίνει μ' αυτόν.",   # Ζ6
    "3.Τ": "Σβηστός πάλι. Ο «Άγιος Νικόλαος» έρχεται. Ο Νίκος λείπει. 03:40.",   # Ζ6
    "4.Λ": "Ο φάρος λέει την αλήθεια. Τώρα, κάτω.",
    "4.Α": "Ξημερώνει. Στο λιμάνι, με τους άλλους. Να περιμένουμε.",
    "4.Τ": "Ξημέρωσε. Η αποθήκη του κάβου σωπαίνει.",   # Ζ7: no decision taken (free / confess: «Ήρθε το Λιμενικό. Να τους δείξω την αίθουσα Β′.» — check_k4)
    "5.Κ": "Η αναφορά. Η Βλάχου τη θέλει πριν τις εφτά.",   # Ζ7 (§10.1)
}
CYC_JS = "() => window.__FAROS_CYC()"
# put the night in a phase begun at t0, rt real seconds in, the clock at t (late: 03:40 has passed)
# (a breath set this way never ends in its twist here: window.__FAROS_BREATH is made huge; Kyra-Maria has already waved)
CYC_AT_JS = """([ph, t, t0, rt, late]) => { window.__FAROS_BREATH = 1e6; S.f.k1wave = 1; S.t = t0; CYC.go(ph, {quiet: 1}); S.cyc.rt = rt; S.t = t; S.f.late = late ? 1 : 0; clock(); }"""


def _cyc(pg):
    return pg.evaluate(CYC_JS)


def _cyc_wait(pg, ph, timeout=15000):
    try:
        pg.wait_for_function("p => window.__FAROS_CYC() && window.__FAROS_CYC().id === p", arg=ph, timeout=timeout)
    except Exception:
        raise TestFailure(f"cycles: the night never reached {ph} (now {_cyc(pg)['id']})")


def _cyc_levels(pg, ms=3300):
    """the short-term level of amb / mus / pulse (dBFS, 3 s), after waiting ms"""
    pg.wait_for_timeout(ms)
    m = pg.evaluate("() => SND.meter()")
    return {c: m["st"][c] for c in ("amb", "mus", "pulse")}


def check_cycles(g):
    pg = g.page
    pg.evaluate("() => { window.__FAROS_BREATH = 6; }")   # a breath of 6 s here; the 3′ cap is checked with time sped up
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    c = _cyc(pg)
    if c["id"] != "0.Π" or c["rate"] != 1 or c["whispers"] or c["goal"] != CYC_GOALS["0.Π"] or pg.evaluate("() => goal()") != CYC_GOALS["0.Π"]:
        raise TestFailure(f"cycles: a new night should begin in the prologue (0.Π, ×1, no whispers, its goal): {c}")
    if pg.evaluate("() => JSON.parse(localStorage.getItem(KEY)).cyc.id") != "0.Π" or pg.evaluate("() => KEY") != "faros-z":
        raise TestFailure("cycles: S.cyc is not in the save under the new key 'faros-z'")
    # 0.Π → 1.Σ: the first move after Kyra-Maria has spoken (Ζ4: and answered her «a coffee first?»)
    g.hit("maria", expect="opts")
    g.choose(OPT["coffeeLater"])
    if _cyc(pg)["id"] != "0.Π":
        raise TestFailure("cycles: the prologue ended before Aris moved on")
    g.hit("plaque")
    _cyc_wait(pg, "1.Σ")
    c = _cyc(pg)
    if c["goal"] != CYC_GOALS["1.Σ"] or not c["whispers"] or c["rate"] != 1 or "Στόχος: " + CYC_GOALS["1.Σ"] not in pg.inner_text("#dlg"):
        raise TestFailure(f"cycles: 1.Σ — goal / whispers / clock ({c})")
    log = pg.evaluate("() => SND.pulse.state().log.map(x => x.code)")
    if "tighten" not in log:
        raise TestFailure(f"cycles: the search did not start with ΣΦΙΞΙΜΟ (pulse log {log})")
    # soft limit (02:48): ×½ in the 4 minutes before, ×¼ from it on; the clock never reaches 03:40 in cycle 1
    r = pg.evaluate("""() => { const t = S.t; const out = [];
      for (const x of [150, 165, 168, 200]) { S.t = x; out.push(CYC.rate()); }
      S.t = 216; tick(10); out.push(S.t, !!S.f.late); S.t = t; clock(); return out; }""")
    if r[:4] != [1, .5, .25, .25] or r[4] >= 220 or r[5]:
        raise TestFailure(f"cycles: 1.Σ soft limit / no 03:40 outside the deadline ({r})")
    # the switches (the rest of 1.Σ is played by the story suites): 1.Λ — the clock stands, the beam turns, the pulse loosens
    pg.evaluate("""() => { Object.assign(S.f, {maria: 1, unlocked: 1, log: 1, box: 1, fuseIn: 1, metN: 1, cave: 1, k1wave: 1}); S.t = 160; clock();
      goto('inside', 300, 440); }""")
    g.expect("idle")
    lv0 = _cyc_levels(pg, 4500)   # in the same place before and after (each place's bed sits at the reference on its own)
    pg.evaluate("() => openSw()")
    g.switches(["Β", "Γ", "Α"])
    _cyc_wait(pg, "1.Λ")
    c = _cyc(pg)
    t0 = pg.evaluate("() => { const t = S.t; tick(1); tick(3); return [t, S.t]; }")
    if t0[0] != t0[1] or not c["beam"] or c["light"] != "beam" or pg.evaluate("() => SND.pulse.state().log.slice(-1)[0].code") != "loosen":
        raise TestFailure(f"cycles: 1.Λ — clock 0 ({t0}), beam ({c})")
    if not pg.evaluate("() => beamOn() && !lit()"):
        raise TestFailure("cycles: 1.Λ — the beam should turn (beamOn) while S.f.lit stays for the final light")
    g.expect("idle")   # the resolution's lines end — Ζ4: 1.Λ lasts until he reaches the harbour (or ~90″ wherever he is)
    pg.wait_for_timeout(1500)
    if _cyc(pg)["id"] != "1.Λ":
        raise TestFailure(f"cycles: 1.Λ should last until the harbour, not end with its lines ({_cyc(pg)['id']})")
    pg.evaluate("() => { S.cyc.rt = 89.5; }")   # the fallback: lingering up at the lighthouse, the breath begins where he is
    _cyc_wait(pg, "1.Α")
    c = _cyc(pg)
    t1 = pg.evaluate("() => { const t = S.t; tick(1); return [t, S.t]; }")
    if abs(t1[1] - t1[0] - .25) > 1e-6 or c["light"] != "warm" or c["whispers"] or pg.evaluate("() => document.getElementById('stage').dataset.cyl") != "warm":
        raise TestFailure(f"cycles: 1.Α — clock ×¼ ({t1}), warm light, no whispers ({c})")
    if pg.evaluate("() => SND.pulse.state().log.slice(-2).map(x => x.code).join()") != "calm,human":
        raise TestFailure(f"cycles: 1.Α should enter with ΗΡΕΜΟ + ΑΝΘΡΩΠΙΝΟ ({pg.evaluate('() => SND.pulse.state().log.slice(-3)')})")
    pg.wait_for_timeout(2500)
    rain = pg.evaluate("() => [CYC.rain(), CYC.P['1.Α'].rain[1], CYC.P['1.Σ'].rain[1]]")
    if not (rain[0] < .35 and rain[1] <= .15 and rain[0] < rain[2]):
        raise TestFailure(f"cycles: the rain should be easing towards almost nothing in the breath ({rain})")
    g.shoot("cycles-breath")
    # the twist after the breath (6 s here), wherever Aris is, with no click: the beam stops and goes out, ΣΠΑΣΙΜΟ(5/4)
    _cyc_wait(pg, "1.Τ", timeout=12000)
    # Ζ4: first the light stops and stares — the beam held, one held note, the goal still the breath's — then out
    pg.wait_for_function("() => document.getElementById('dlg').dataset.st === 'line'", timeout=STEP_TIMEOUT)
    c = _cyc(pg)
    if not (c["beam"] and pg.evaluate("() => RND.held && SND.pulse.state().held") and "Στόχος: " + CYC_GOALS["1.Τ"] not in pg.inner_text("#dlg") and CYC_GOALS["1.Τ"] != c["goal"]):
        raise TestFailure(f"cycles: 1.Τ should first hold the beam and one note, without telling the twist in the goal ({c})")
    pg.click("#dlg", position={"x": 6, "y": 6})
    pg.wait_for_function("() => S.f.k1out === 1", timeout=STEP_TIMEOUT)
    c = _cyc(pg)
    if c["beam"] or c["goal"] != CYC_GOALS["1.Τ"] or pg.evaluate("() => SND.pulse.state().log.slice(-1)[0].code") != "break":
        raise TestFailure(f"cycles: 1.Τ — beam off, goal, ΣΠΑΣΙΜΟ ({c}, {pg.evaluate('() => SND.pulse.state().log.slice(-2)')})")
    if not any("Το ρεύμα δεν είναι φως" in x for x in [pg.inner_text("#txt")] + _tns_said(g)[0]):
        raise TestFailure("cycles: inside, the twist should end with ΑΡΓΟΣ holding the lens")
    _cyc_wait(pg, "2.Σ")
    c = _cyc(pg)
    if c["deadline"] or "να το σταματήσω" not in c["goal"] or pg.evaluate("() => SND.pulse.state().log.slice(-1)[0].code") != "tighten":
        raise TestFailure(f"cycles: 2.Σ — a search with a soft limit (Ζ5: the deadline is the last search's), its goal, ΣΦΙΞΙΜΟ ({c})")
    # constant loudness across these phase changes (principle B): amb / mus / pulse within 2 dB of where they were
    lv1 = _cyc_levels(pg)
    jump = {k: round(lv1[k] - lv0[k], 1) for k in lv0 if lv0[k] > -90 and lv1[k] > -90}
    if not jump or any(abs(v) > 2 for v in jump.values()):
        raise TestFailure(f"cycles: a channel's level moved over 2 dB across the phase changes ({lv0} → {lv1})")
    print(f"  [cycles] 0.Π→1.Σ→1.Λ→1.Α→1.Τ→2.Σ; level change {jump} dB")
    # the save keeps S.cyc; a load gives the same phase back
    pg.evaluate("() => save()")
    sv = pg.evaluate("() => JSON.parse(localStorage.getItem(KEY)).cyc")
    pg.evaluate("() => { const s = JSON.parse(localStorage.getItem(KEY)); s.cyc.rt = 42; S.cyc = {id: '0.Π', t0: 130, rt: 0, bt: 0}; resume(s); }")
    back = _cyc(pg)
    if sv["id"] != "2.Σ" or back["id"] != "2.Σ" or abs(back["rt"] - 42) > 2:
        raise TestFailure(f"cycles: save/load of S.cyc ({sv} → {back})")
    # 03:40 only in the deadline search; .hot / .crit with it
    # Ζ5: in 2.Σ the clock never reaches the boat (soft limit 03:10, never past 03:34); the deadline is the last search's (4.Σ)
    r0 = pg.evaluate("() => { S.t = 200; tick(60); return [S.t <= 214, !!S.f.late, document.getElementById('clk').classList.contains('crit')]; }")
    if r0 != [True, False, False]:
        raise TestFailure(f"cycles: 2.Σ must not reach 03:40 ({r0})")
    r = pg.evaluate("() => { CYC.go('4.Σ', {quiet: 1}); S.t = 214; tick(1); const o = [document.getElementById('clk').classList.contains('crit'), !!S.f.late]; S.t = 180; CYC.go('2.Σ', {quiet: 1}); return o; }")
    if r != [True, False]:
        raise TestFailure(f"cycles: the last minutes of the deadline search ({r})")
    pg.evaluate("() => { S.t = 180; clock(); }")
    # the 3′ cap, with time sped up ×60: a talk with someone holds the twist only until 3′ (it is cut and kept); a question waits
    pg.evaluate("() => { delete window.__FAROS_BREATH; window.__FAROS_CYC_SPEED = 60; }")
    pg.evaluate("() => { goto('harbor', 400, 450); }")
    g.expect("idle")
    pg.evaluate("() => { delete S.f.k1out; S.f.cafeCall = 1; CYC.go('1.Α'); say([[M, 'Μια κουβέντα που κρατάει.'], [M, 'Κι άλλη μία.']], null, {key: 'harbor:maria'}); }")   # Ζ8α: her call from the door already made
    pg.wait_for_function("() => CYC.state().rt >= 155", timeout=8000)
    if _cyc(pg)["id"] != "1.Α":
        raise TestFailure("cycles: the breath ended at 2½′ while someone was talking (it should wait, up to 3′)")
    _cyc_wait(pg, "1.Τ", timeout=8000)
    rt = pg.evaluate("() => CYC.state().log.slice(-1)[0]")
    kept = pg.evaluate("() => PEND.has('harbor:maria') || !!(S.f.dl && S.f.dl['harbor:maria'])")
    if not kept:
        raise TestFailure("cycles: the talk cut by the 3′ cap was not kept for later (Ζ1)")
    _tns_said(g)
    pg.evaluate("() => { delete S.f.k1out; S.f.cafeCall = 1; CYC.go('1.Α'); ask('', 'Μια ερώτηση που περιμένει;', [{t: 'Ναι', fn() {}}], null, {key: 'harbor:maria'}); }")
    pg.wait_for_function("() => CYC.state().rt >= 200", timeout=8000)
    if _cyc(pg)["id"] != "1.Α":
        raise TestFailure("cycles: a waiting question should hold the breath past 3′ (the one exception)")
    g.choose("Ναι", expect=None)
    _cyc_wait(pg, "1.Τ", timeout=8000)
    _tns_said(g)
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 1; window.__FAROS_BREATH = 6; }")
    # the jumps: 3.Τ → max(S.t, 03:20); 4.Α → 05:20 (Ζ7); S.f.lit stops the clock
    j = pg.evaluate("""() => { const o = []; delete S.f.lit; S.t = 190; CYC.go('3.Τ'); o.push(S.t); CYC.go('3.Σ'); S.t = 205; CYC.go('3.Τ'); o.push(S.t);
      CYC.go('4.Σ'); S.t = 219; tick(2); o.push(!!S.f.late); S.f.late = 0; S.f.lit = 1; CYC.go('4.Λ'); const a = S.t; tick(5); o.push(S.t === a);
      CYC.go('4.Α'); o.push(S.t); return o; }""")
    if j != [200, 205, True, True, 320]:   # Ζ7: the dawn opens at 05:20 («Σε είκοσι λεπτά, το σκάφος του Λιμενικού…», 05:40)
        raise TestFailure(f"cycles: the clock's jumps / late only in cycle 4 / lit stops it ({j})")
    g.expect("idle")
    # every phase's goal (§10.1 word for word where the BRIDGE keeps it), its light, its rate
    seen = {}
    for ph, want in CYC_GOALS.items():
        got = pg.evaluate("p => { busy = false; CYC.go(p, {quiet: 1}); return [goal(), CYC.rate(), CYC.light()]; }", ph)
        seen[ph] = got[1]
        if got[0] != want:
            raise TestFailure(f"cycles: the goal of {ph} is {got[0]!r}, want {want!r}")
    rates = pg.evaluate("() => CYC.ORDER.map(p => [p, CYC.P[p].rate])")
    if any(r for p, r in rates if p[2] in "ΛΤ" and p != "3.Τ") or any(r != .25 for p, r in rates if p in ("1.Α", "2.Α", "3.Α")):
        raise TestFailure(f"cycles: rates per phase ({rates})")
    # TNS: the beats only in their phase, the whispers only in a search
    b = pg.evaluate("""() => { const o = []; for (const p of ['1.Α', '2.Α', '1.Λ']) { CYC.go(p, {quiet: 1}); o.push(CYC.wh()); }
      CYC.go('2.Σ', {quiet: 1}); o.push(CYC.wh()); return o; }""")
    if b != [0, 0, 0, 1]:
        raise TestFailure(f"cycles: whispers only in a search ({b})")
    print(f"  [cycles] goals and rates per phase ok; jumps {j}")


def check_cycles_oldsave(g):
    """a save from before Ζ3 ('faros-ch1', 'faros-slot-N') shows in «Φόρτωση» as from the previous version and does not load"""
    pg = g.page
    pg.evaluate("""() => { const s = {scene: 'tower', inv: ['lantern'], sel: null, f: {maria: 1}, notes: [], log: [], docs: [], eth: {h: 0, c: 0, r: 0}, t: 150, x: 400, y: 450};
      localStorage.setItem('faros-ch1', JSON.stringify(s)); localStorage.setItem('faros-auto-at', String(Date.now()));
      localStorage.setItem('faros-slot-2', JSON.stringify({v: 1, at: Date.now(), scene: 'tower', s})); }""")
    pg.reload()
    pg.wait_for_selector("#start.show")
    if pg.is_visible("#bCont") or not pg.is_visible("#bLoad"):
        raise TestFailure("cycles: with only old saves, «Συνέχεια» should be hidden and «Φόρτωση» shown")
    pg.click("#bLoad")
    pg.wait_for_selector("#slots.show")
    old = pg.locator("#slList .slot.old")
    if old.count() != 2:
        raise TestFailure(f"cycles: the two old saves should be listed as from the previous version ({old.count()})")
    g.shoot("cycles-oldsave")
    old.first.locator(".sl-main").click()
    msg = pg.inner_text("#slMsg")
    if "Αυτή η νύχτα παίχτηκε με άλλους κανόνες" not in msg or not pg.is_visible("#slots") or pg.evaluate("() => started"):
        raise TestFailure(f"cycles: an old save loaded, or no message ({msg!r})")
    print(f"  [cycles] old saves: {msg!r}")


def run_cycles(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        r = _run_simple(b2, base_url, page_path, label, "cycles", check_cycles)
        if not r["ok"]:
            return r
        r2 = _run_simple(b2, base_url, page_path, label, "cycles", check_cycles_oldsave)
        r2["secs"] = round(r["secs"] + r2["secs"], 1)
        r2["errors"] = r["errors"] + r2["errors"]
        return r2
    finally:
        b2.close()


# --- Ζ4: the prologue and cycle 1 with their real beats (--only k1) ----------------------------------------------------------------
# docs/SCENARIO.md §3–§4, §10.5: Π1 (the doctor's boat, ninety minutes), Π2 (Kyra-Maria; «a coffee first?» WAITS — real timing, a
# question never moves on; walking away leaves it unanswered; ↺ on the next touch), Π3 (the figure on the beach path), the search
# (crate, the «Γαλήνη» + rope + rocks by the lantern, monument, cape, the keypad, the logbook, the board, the bottle, the grey box in
# standby: ΑΡΓΟΣ hidden, never «μηδέν»), the beach and the sack, the cave (Nikos's talk cut by a walk away and picked up with its «↩»;
# his palm stays shut; «will they blame my father?» waits; no promise), Lefteris, the fuse and the switches that LIGHT THE LAMP (1.Λ:
# the beam turns, S.f.lit untouched), Maria's far voice on the cape (at the top, not over Aris), the breath in the café
# (1.Α, Ζ8α: Maria calls him in from her door, warm light, ×¼, Nikos on the couch, the coffee, «will you stay?», the binoculars, Nikos's topics), and the twist
# (1.Τ: the beam held still on the glass, then dark with ΣΠΑΣΙΜΟ, the red screen in the keeper's window, «ΣΥΜΒΑΝΤΑ: 0») → 2.Σ.
# Shots k1-*-1280x800 / 390x844. Run alone: --only k1
def _k1_said(g, limit=60):
    """click through the lines on screen (a click per line), returning them and the state that ends them"""
    said = []
    for _ in range(limit):
        s = g.state()
        if s == "opts" and _why_answer(g):   # Ζ9ε2: the doctor's question on the café's telephone (love2 checks it waits)
            continue
        if s != "more":
            return said, s
        t = g.page.inner_text("#txt")
        if not said or said[-1] != t:
            said.append(t)
        g.page.click("#dlg", position={"x": 6, "y": 6})
    raise TestFailure(f"k1: the dialogue never ended ({said[-3:]})")


def check_k1(g):
    pg = g.page
    g.path = "k1"
    pg.evaluate("() => { window.__FAROS_BREATH = 60; }")
    cyc = lambda: pg.evaluate("() => window.__FAROS_CYC()")

    def ground(x, y):
        p = pg.evaluate(FREE_GROUND_JS, [x, y])
        cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, p)
        pg.mouse.click(cx, cy)
        pg.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)

    def need(lines, *words):
        j = " ".join(lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"k1: missing {miss} in {lines[-6:]}")

    # Π1
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    said, end = _k1_said(g)
    need(said, "Η βάρκα της γιατρού γυρίζει στη Σύρο", "Ενενήντα λεπτά. …Εντάξει.", "Μπορείς να φύγεις όποτε θέλεις.")
    if end != "idle" or cyc()["id"] != "0.Π":
        raise TestFailure(f"Π1: {end}, {cyc()['id']}")
    g.shoot("k1-prologue")
    # Π2 — real timing for the question: it waits; a walk away leaves it unanswered; ↺ on the next touch
    g.hit("maria", expect=None)
    said, end = _k1_said(g)
    need(said, "Μου έπιασε το μανίκι", "το ανθρώπινο ρίσκο", "Τη βάζει παντού")
    if end != "opts" or "Θα πιεις έναν καφέ πρώτα" not in g.dlg_text() or not pg.evaluate("() => S.f.maria === 1 && S.notes.some(n => n.includes('Δανάης'))"):
        raise TestFailure(f"Π2: the coffee question / what she told ({end}, {g.dlg_text()!r})")
    pg.evaluate("() => { window.__FAROS_HOLD = 0; }")
    pg.wait_for_timeout(int(pg.evaluate("() => lineMs('x'.repeat(200))")) + 600)
    if g.state() != "opts" or pg.evaluate("() => S.f.coffee"):
        raise TestFailure("Π2: a waiting question moved on by itself")
    g.shoot("k1-coffee-waits")
    ground(640, 470)
    if pg.evaluate("() => S.f.coffee || document.querySelectorAll('#opts .opt').length") or not pg.evaluate("() => PEND.has('harbor:maria')"):
        raise TestFailure("Π2: walking away should hide the question unanswered and keep it")
    pg.evaluate("() => { window.__FAROS_HOLD = 1; }")
    g.hit("maria", expect="opts")
    if "Ναι ή όχι" not in g.dlg_text():
        raise TestFailure(f"Π2: the coffee question should come back with its «↺» ({g.dlg_text()!r})")
    g.choose(OPT["coffeeLater"])
    if pg.evaluate("() => S.f.coffee") != "later":
        raise TestFailure("Π2: the answer was not kept")
    print("  [k1] Π1, Π2: the coffee question waited, was hidden by a walk away, came back with ↺")
    # Κ1.Σ1–Σ4
    g.hit("plaque")
    _cyc_wait(pg, "1.Σ")
    g.hit("crate")
    g.require_item("lantern")
    g.hit("boat")
    for want in ("Κομμένο, όχι σκισμένο", "κυματοθραύστη"):   # Ζ8β: the second look by the lantern points out along the breakwater
        g.use("lantern", "boat", expect=None)
        said, end = _k1_said(g)
        need(said, want)
    g.go("toRocks", "Τα βράχια")   # Ζ8β: Κ1.Σ3 in its own scene
    _k1_said(g)
    g.hit("galini", expect=None)
    said, end = _k1_said(g)
    need(said, "Πομπό δεν είχε")
    if not pg.evaluate("() => S.f.rope === 1 && S.f.rocks === 1"):
        raise TestFailure("Κ1.Σ2/Σ3: the rope by the lantern / the rocks of the «Γαλήνη»")
    g.go("toHarbor", "Το λιμάνι")
    # Π3 on the way to the beach: the little figure with something yellow, Maria's call
    g.hit("toBeach", expect=None)
    pg.wait_for_function("() => typeof P3FIG !== 'undefined' && P3FIG", timeout=STEP_TIMEOUT)
    if "p3fig" not in pg.evaluate("() => RND.order(460)"):
        raise TestFailure("Π3: the figure is not drawn")
    g.shoot("k1-figure")
    said, end = _k1_said(g)
    need(said, "κάτι κίτρινο στους ώμους", "Νίκοοο", "Κίτρινο. Σωσίβιο.")
    g.expect("idle")
    if g.scene() != "Η παραλία" or not pg.evaluate("() => S.f.sawN === 1"):
        raise TestFailure(f"Π3: after the figure the exit should go on to the beach ({g.scene()!r})")
    # Κ1.Σ10–Σ12
    g.hit("steps")
    g.hit("bag", expect="opts")
    g.choose(OPT["bagKeep"])
    pg.evaluate("() => { S.f.oiled = 1; }")   # Ζ9γ1: the lantern already filled (the combination: --only combine, the paths)
    g.use("lantern", "cave", expect=None)
    pg.wait_for_function("() => S.scene === 'cave' && !document.querySelector('#stage.dark')", timeout=STEP_TIMEOUT)
    pg.wait_for_function("() => DLC && DLC.key === 'cave:nikos'", timeout=STEP_TIMEOUT)
    g.page.click("#dlg", position={"x": 6, "y": 6})
    g.page.click("#dlg", position={"x": 6, "y": 6})
    ground(250, 470)   # walking away in the middle: gone at once, kept
    if pg.evaluate("() => !!DLC || !PEND.has('cave:nikos') || S.f.metN || has('fuse')"):
        raise TestFailure("Κ1.Σ11: walking away should end Nikos's talk at once and keep it (no fuse yet)")
    g.hit("nikos", expect=None)
    said, end = _k1_said(g)
    if not said or not said[0].startswith("Γύρισες. Πάρ' την, ρε"):
        raise TestFailure(f"Κ1.Σ11: Nikos should take it up with his «↩» ({said[:2]})")
    need(said, "Κοιτάζει τα χέρια του.", "Εγώ ήμουν σπίτι.", "Την παλάμη του δεν την ανοίγει.")
    if end != "opts" or "θα πουν ότι φταίει αυτός" not in g.dlg_text() or not g.has_item("fuse") or pg.evaluate("() => S.f.prom || null"):
        raise TestFailure(f"Κ1.Σ11: the fuse, then «will they blame my father?» — and no promise ({end}, {g.dlg_text()!r})")
    g.shoot("k1-cave")
    g.choose(OPT["n1Know"])
    g.hit("lef", expect=None)
    said, _ = _k1_said(g)
    need(said, "μην τρέχεις στο κατάστρωμα", "Από τότε αυτό λέει. Τον σάκο.")
    g.use("bag", "lef")
    print("  [k1] Π3, the search outside, the cave: walk away / ↩, the lie, the question, no promise")
    # Κ1.Σ5–Σ9, Σ14
    g.go("out2", "Η παραλία")
    g.go("toHarbor2", "Το λιμάνι")
    g.go("toTower", "Ο κάβος")
    g.hit("shed")
    g.hit("door", expect="cu:pad")
    g.keypad("1887")
    g.expect("idle")
    g.hit("log")
    g.hit("bottle")
    g.hit("box")
    k1_argos_hidden(g, True)
    g.use("fuse", "box", expect="cu:sw")
    g.switches(["Β", "Γ", "Α"])
    # Κ1.Λ: the switches light the lamp
    _cyc_wait(pg, "1.Λ")
    c = cyc()
    if not (c["beam"] and pg.evaluate("() => S.f.k1lit === 1 && S.f.power === 1 && !S.f.lit && S.log.includes('Ξανάναψες τον φάρο.')")):
        raise TestFailure(f"Κ1.Λ: the lamp should turn (beam, k1lit) while S.f.lit waits for the final light ({c})")
    said, end = _k1_said(g)
    need(said, "Και πιάνει.", "Οκτώ δευτερόλεπτα.")
    pg.wait_for_timeout(1200)
    if cyc()["id"] != "1.Λ":   # Ζ4 (review): the breath begins at the harbour, not in the lighthouse
        raise TestFailure(f"Κ1.Λ: should last until he reaches the harbour ({cyc()['id']})")
    g.hit("argos")             # Κ1.Λ: the console thanks him («Ευχαριστώ, Άρη») — lingering here costs the breath nothing
    if "στο καφενείο" not in cyc()["goal"]:
        raise TestFailure(f"Κ1.Λ/Α: the goal should send him down to the café ({cyc()['goal']!r})")
    # Maria's far voice on the cape (Ζ3 leftover ε): at the top, in italics, not over Aris
    g.hit("out", expect=None)
    pg.wait_for_function("() => S.scene === 'tower'", timeout=STEP_TIMEOUT)
    for _ in range(60):
        if pg.evaluate("() => !!document.querySelector('#sub.far.on')"):
            break
        if g.state() == "more" and "Άρηηη" not in pg.inner_text("#txt"):
            pg.click("#dlg", position={"x": 6, "y": 6})
        pg.wait_for_timeout(150)
    else:
        raise TestFailure(f"Κ1.Λ: Maria's far voice never showed on the cape {pg.evaluate('() => [S.f.k1wave, CYC.id(), S.scene, busy, !!DLC, moving, cuIsOpen(), document.querySelector(\'#sub\').className, document.querySelector(\'#txt\').textContent]')}")
    far = pg.evaluate("() => { const a = document.querySelector('#sub').getBoundingClientRect(), s = document.querySelector('#stage').getBoundingClientRect(); return a.top - s.top; }")
    if far > 60:
        raise TestFailure(f"Κ1.Λ: Maria's far voice should hang at the top of the stage ({far:.0f} px down)")
    g.shoot("k1-far-voice")
    _k1_said(g)
    g.expect("idle")
    # Κ1.Α — Ζ8α: in the harbour Maria calls him in from her open door; the breath begins as he goes into the café
    g.hit("toHarbor", expect=None)
    pg.wait_for_function("() => S.scene === 'harbor' && S.f.cafeCall === 1", timeout=STEP_TIMEOUT)
    said, end = _k1_said(g)
    need(said, "σου κράτησα τον καφέ")
    if cyc()["id"] != "1.Λ" or not pg.evaluate("() => hsList().some(h => h.id === 'cafeDoor') && !hsList().some(h => h.id === 'coffee')"):
        raise TestFailure(f"Κ1.Α: the café's door is the way in; the breath has not begun in the harbour ({cyc()['id']})")
    g.hit("cafeDoor", expect=None)
    pg.wait_for_function("() => S.scene === 'cafe' && DLC && DLC.key === 'cafe:maria'", timeout=STEP_TIMEOUT)
    if cyc()["id"] != "1.Α" or cyc()["rt"] > 3:
        raise TestFailure(f"Κ1.Α: the breath should begin as he goes into the café ({cyc()})")
    said, end = _k1_said(g)
    need(said, "μου γέμισες το πάτωμα θάλασσα", "Της πόλης είσαι, παιδί μου.", "Σαν να 'χει πεζοδρόμιο από κάτω.", "Είναι μαλακό. …Κάπως.")
    c = cyc()
    hs = pg.evaluate("() => hsList().map(h => h.id)")
    if not (c["id"] == "1.Α" and c["rate"] == .25 and c["light"] == "warm" and not c["whispers"] and pg.evaluate("() => S.f.cafe === 1")
            and {"nikos", "coffee", "bino", "maria", "out"} <= set(hs) and {"nikos", "maria"} <= set(pg.evaluate("() => RND.npcs()"))):
        raise TestFailure(f"Κ1.Α: the breath in the café ({c}, {hs})")
    g.hit("coffee", expect="opts")
    if "Θα μείνεις ως το πρωί" not in g.dlg_text():
        raise TestFailure(f"Κ1.Α: «will you stay?» after the coffee ({g.dlg_text()!r})")
    g.choose(OPT["stayYes"])
    g.hit("bino", expect=None)
    said, _ = _k1_said(g)
    need(said, "«Γυρίζει», έλεγε, «άρα κοιμάμαι».")
    g.hit("nikos", expect="opts")
    g.choose("«Ο Αργύρης;»", expect=None)
    said, end = _k1_said(g)
    need(said, "Μηδέν τοις εκατό.")
    g.choose("«Πώς είσαι;»", expect=None)
    said, end = _k1_said(g)
    need(said, "Κρυώνω λίγο. Καλά.", "Την παλάμη του την κρατά ακόμα κλειστή")
    g.shoot("k1-breath")
    ground(400, 470)   # the topics just go
    if pg.evaluate("() => S.f.stay") != "yes" or g.state() != "idle":
        raise TestFailure("Κ1.Α: «stay» / the topics on walking away")
    rain = pg.evaluate("() => CYC.rain()")
    print(f"  [k1] Κ1.Λ lamp lit by the switches; Κ1.Α in the café: ×¼, warm, rain {rain:.2f}, coffee / stay / binoculars / Nikos")
    # Κ1.Τ — the beam comes in through the café's window and stops there, goes out; the red screen is told, never drawn in here
    pg.evaluate("() => { S.cyc.rt = Math.max(S.cyc.rt, CYC.state().breathS - .5); }")
    _cyc_wait(pg, "1.Τ")
    pg.wait_for_function("() => document.getElementById('dlg').dataset.st === 'line'", timeout=STEP_TIMEOUT)
    if not pg.evaluate("() => RND.held && S.f.beam === 1 && !S.f.k1out && SND.pulse.state().held"):
        raise TestFailure("Κ1.Τ: the beam should first stop and stay, held on the glass, the pulse on one held note")
    if "τον σβήνει" in pg.inner_text("#dlg") or "τον σβήνει" in pg.evaluate("() => goal()"):   # Ζ9β1: 1.Τ «…Κάτι μέσα στον φάρο τον σβήνει. Τι;»
        raise TestFailure("Κ1.Τ: the goal tells the twist before the light has gone out")
    held, k = [], 0
    for _ in range(12):
        t = pg.inner_text("#txt")
        held.append(t)
        if "σταμάτησε" in t:
            break
        pg.click("#dlg", position={"x": 6, "y": 6})
        pg.wait_for_timeout(80)
    pg.wait_for_timeout(700)
    if g.scene() != "Το καφενείο" or pg.evaluate("() => RND.cafe().far.g") < .99:
        raise TestFailure(f"Κ1.Τ: held in the café's window ({g.scene()!r}, {pg.evaluate('() => RND.cafe()')})")
    g.shoot("k1-twist-held")
    pg.click("#dlg", position={"x": 6, "y": 6})
    pg.wait_for_function("() => S.f.k1out === 1", timeout=STEP_TIMEOUT)
    st = pg.evaluate("() => [RND.held, S.f.beam, redWin(), SND.pulse.state().log.slice(-3).map(x => x.code), SND.pulse.state().held, goal()]")
    if st[0] or st[1] or not st[2] or "break" not in st[3] or st[4] or "τον σβήνει" not in st[5]:   # Ζ9β1
        raise TestFailure(f"Κ1.Τ: dark — not held, no beam, the red window, ΣΠΑΣΙΜΟ ({st})")
    said, end = _k1_said(g)
    pg.wait_for_timeout(300)
    need(held + said, "μπαίνει από το τζάμι", "Και σταματά.", "Το καφενείο ασπρίζει.", "Κοιτάζει.", "Σαν μάτι που κλείνει.", "«ΣΥΜΒΑΝΤΑ: 0».", "«Συμβάντα: μηδέν».", "Ο μικρός μένει εδώ μαζί μου.")
    g.shoot("k1-twist-red")
    _cyc_wait(pg, "2.Σ")
    # Ζ5 (Κ2.Σ12) — Ζ8α: Nikos stays with Maria in the café (on the couch); Lefteris is carried in by the stove while Aris is out
    g.expect("idle")
    g.go("out", "Το λιμάνι")
    g.go("cafeDoor", "Το καφενείο")
    if "nikos" not in pg.evaluate("() => RND.npcs()") or not pg.evaluate("() => hsList().some(h => h.id === 'lef')") or not pg.evaluate("() => S.notes.some(n => n.includes('ΣΥΜΒΑΝΤΑ: 0'))"):
        raise TestFailure("Κ1.Τ → 2.Σ: Nikos stays with Maria in the café, Lefteris by the stove; the note")
    if pg.evaluate("() => SC.harbor.npc().some(n => n.id === 'nikos') || SC.harbor.hs().some(h => h.id === 'lef' || h.id === 'coffee')"):
        raise TestFailure("Κ1.Τ → 2.Σ: nobody of the café left on the harbour's doorstep (BRIDGE Ζ8 gone)")
    print(f"  [k1] Κ1.Τ: held on the glass ({len(held)} lines), dark + ΣΠΑΣΙΜΟ, red screen «ΣΥΜΒΑΝΤΑ: 0» → 2.Σ")


def run_k1(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "k1", check_k1)


# --- Ζ5: cycle 2 (--only k2) ---------------------------------------------------------------------------------------------
# docs/SCENARIO.md §5, §10.6: the night set at the start of 2.Σ (after cycle 1's twist) and played as a player does — the console's log
# («photograph / ask» waits; walked away from, ΑΡΓΟΣ purges it when Aris turns his back), the creator, the lamp seen close (the pin
# «wants two hands», the lens not solvable), the racks, «Markos» on the phone at the change of scene (a walk away never answers; ↺),
# Lefteris awake at the café's door (his question waits) and Nikos on the step (the cave empty), «Βρήκα πού ζεις» → the decision
# (↺ after a walk away) → the light turns again (2.Λ, ΛΥΣΙΜΟ), the harbour → the breath (2.Α: rain 0, clock ×¼, Danae's call), the
# twist by itself (2.Τ: Stathis's voice from the lighthouse, ΔΙΠΛΑΣΙΑΣΜΟΣ + ΜΗΧΑΝΙΚΟ at «Ξεκουράσου», Maria rings the clinic), the
# screen with the «ΣΥΝΘΕΤΙΚΕΣ» voices and the vitals (kill: the dead screen fed from elsewhere) → 3.Σ; the other two decisions; the
# bridge after the vault (3.Τ → 4.Σ, the lure at the stair, the pin held). Shots k2-*.png. Run alone: --only k2
K2_SETUP_JS = """() => { window.__FAROS_BREATH = 8;
  Object.assign(S.f, {maria: 1, coffee: 'later', unlocked: 1, log: 1, box: 1, lantern: 1, cave: 1, metN: 1, n1: 'know', bagTaken: 1, bagLeft: 1,
    fuseIn: 1, power: 1, k1lit: 1, cafeIn: 1, cafe: 1, k1cup: 1, k1out: 1, k1wave: 1, argosMet: 1, shed: 1, storeOpen: 1, storeIn: 1, sawN: 1});
  give('lantern'); S.t = 163; CYC.go('2.Σ'); goto('inside', 300, 440); render(); }"""


def check_k2(g):
    pg = g.page
    g.path = "k2"
    cyc = lambda: pg.evaluate("() => window.__FAROS_CYC()")
    pulse = lambda: pg.evaluate("() => SND.pulse.state()")

    def ground(x, y):
        p = pg.evaluate(FREE_GROUND_JS, [x, y])
        cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, p)
        pg.mouse.click(cx, cy)
        pg.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)

    def need(lines, *words):
        j = " ".join(lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"k2: missing {miss} in {lines[-8:]}")

    beats = []

    def talk(hid, want="idle"):
        if g.state() == "more":   # a beat of the phase (js/tension.js: the commander's voice) may be speaking
            beats.extend(_k1_said(g)[0])
        g.hit(hid, expect=None)
        said, end = _k1_said(g)
        if want and end != want:
            raise TestFailure(f"k2: {hid} ended in {end!r}, want {want!r} ({said[-3:]})")
        return said

    def say_through(limit=40):
        said = []
        for _ in range(limit):
            if not pg.evaluate("() => !!(DLC && DLC.kind === 'say')"):
                return said
            said.append(pg.inner_text("#txt"))
            pg.click("#dlg", position={"x": 6, "y": 6})
            pg.wait_for_timeout(30)
        raise TestFailure("k2: a talk in a close-up never ended")

    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    _k1_said(g)
    pg.evaluate(K2_SETUP_JS)
    g.expect("idle")
    c = cyc()
    if c["id"] != "2.Σ" or c["deadline"] or "να το σταματήσω" not in c["goal"] or pulse()["log"][-1]["code"] != "tighten":
        raise TestFailure(f"k2: 2.Σ — no deadline (soft limit 03:10), the goal, ΣΦΙΞΙΜΟ ({c['id']}, {c['deadline']}, {c['goal']!r})")
    # Κ2.Σ1 — the log; «Τι κάνεις;» waits; a walk away → purged behind his back
    said = talk("argos", "opts")
    need(said, "Καλησπέρα ξανά, Άρη.", "02:41", "Φρένο φακού: ενεργό", "Ο Νίκος δεν ήταν σπίτι.")
    if not pg.evaluate("() => S.f.argosLog === 1 && cuKind() === 'argos'") or "Ο ΑΡΓΟΣ σβήνει τον φάρο" not in cyc()["goal"]:
        raise TestFailure("Κ2.Σ1: the log, the console, the goal after it")
    g.shoot("k2-log")
    ground(560, 460)
    if pg.evaluate("() => cuIsOpen() || document.querySelectorAll('#opts .opt').length || S.f.proof"):
        raise TestFailure("Κ2.Σ1: a walk away should close the console and leave the choice unmade")
    said = talk("argos")
    need(said, "ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ ΚΑΝΟΝΙΚΑ", "Περίμενε να γυρίσω την πλάτη μου.")
    if not pg.evaluate("() => S.f.logPurged === 1 && !S.f.proof && !S.inv.includes('photo')"):
        raise TestFailure("Κ2.Σ1: walked away — the log purged, no photo")
    said = talk("argos")   # Κ2.Σ2
    need(said, "21:00–02:45", "14.208", "Μου έμαθε ότι το ψέμα δεν κοστίζει.")
    print("  [k2] Κ2.Σ1–Σ2: the log waited, purged behind his back after a walk away; the creator")
    # Κ2.Σ11 — the lamp, seen close: no lure in cycle 2; the pin wants two hands; the lens does not turn
    g.expect("idle")
    g.go("stairs", "Η λυχνία")
    if pg.evaluate("() => S.f.lure || S.f.defied || S.f.lampIn !== 1"):
        raise TestFailure("Κ2.Σ11: up to the lamp without ΑΡΓΟΣ's lure/threat (those are the last search's)")
    g.hit("mech", expect="cu:lens")
    pg.click("#cu [data-pin]")
    pg.wait_for_function("() => S.f.pinTwo === 1", timeout=STEP_TIMEOUT)
    said = say_through()
    pg.wait_for_function("() => !document.querySelector('#cu .pinout')", timeout=4000)
    pg.click("#cu [data-crank]")
    pg.wait_for_timeout(300)
    if pg.evaluate("() => S.f.lensPin || S.f.lit || S.f.lensOk") or not pg.evaluate("() => S.notes.some(n => n.includes('δύο χέρια'))"):
        raise TestFailure("Κ2.Σ11: the pin slips back (two hands), the lens stays still, the note")
    need(said, "δύο τεχνικούς", "Ένας. Για την ώρα.")
    g.shoot("k2-pin")
    pg.keyboard.press("Escape")
    g.expect("idle")
    g.go("down", "Μέσα στον φάρο")
    print("  [k2] Κ2.Σ11: the lamp — the pin wants two hands (S.f.pinTwo), no lure, the lens not solvable")
    # Κ2.Σ7 — the racks; Κ2.Σ13 — «Markos» at the change of scene; a walk away does not answer; ↺
    g.go("out", "Ο κάβος")
    g.go("shed", "Η αποθήκη")
    said = talk("racks")
    need(said, "ΜΗΝ ΑΓΓΙΖΕΤΕ — ΜΑΘΑΙΝΕΙ", "Ένα χοντρό, μαύρο", "Στο γκρι κουτί.")
    if pg.evaluate("() => S.f.k2call") or "Βρήκα" in " ".join(pg.evaluate("() => S.notes")):
        raise TestFailure("Κ2.Σ13: the call should wait for the change of scene")
    g.hit("toCape", expect=None)   # the call comes as he steps out
    pg.wait_for_function("() => S.f.k2call === 1", timeout=STEP_TIMEOUT)
    said, end = _k1_said(g)
    if g.scene() != "Ο κάβος":
        raise TestFailure(f"Κ2.Σ13: the call should ring as he comes out on the cape ({g.scene()!r})")
    need(said, "Μάρκος Αλεξίου, από τη «Νηρεύς»", "Μια θέση στην Αθήνα.")
    if end != "opts" or "συνεννοηθούμε" not in g.dlg_text() or pulse()["mech"]:
        raise TestFailure(f"Κ2.Σ13: the question waits, the pulse without ΜΗΧΑΝΙΚΟ ({end}, {pulse()['mech']})")
    g.shoot("k2-call")
    ground(300, 470)
    if pg.evaluate("() => S.f.k2callA || S.f.bribe || S.f.refused || document.querySelectorAll('#opts .opt').length"):
        raise TestFailure("Κ2.Σ13: walking away must not answer the call")
    pg.wait_for_function("() => document.querySelectorAll('#opts .opt').length > 0 || (DLC && DLC.kind === 'say')", timeout=12000)
    said, end = _k1_said(g)
    if end != "opts" or "Κόπηκε η γραμμή" not in g.dlg_text():
        raise TestFailure(f"Κ2.Σ13: the same number rings again with its ↺ ({end}, {g.dlg_text()!r})")
    g.choose(OPT["bribeNo"])
    if not pg.evaluate("() => S.f.refused === 1 && S.f.k2callA === 1 && !S.f.bribe"):
        raise TestFailure("Κ2.Σ13: refused")
    print("  [k2] Κ2.Σ7, Κ2.Σ13: the racks; «Markos» called at the change of scene, a walk away left it unanswered, ↺, refused")
    # Κ2.Σ12 — Ζ8α: in the café, Lefteris awake by the stove (his question waits), Nikos on the couch; the cave is empty
    g.go("toHarbor", "Το λιμάνι")
    if pg.evaluate("() => SC.harbor.hs().some(h => h.id === 'lef' || h.id === 'maria') || !hsList().some(h => h.id === 'cafeDoor')"):
        raise TestFailure("Κ2.Σ12: the harbour's doorstep is empty now (Maria inside), its door the way in")
    g.go("cafeDoor", "Το καφενείο")
    if pg.evaluate("() => SC.cave.npc().length || SC.cave.hs().some(h => h.id === 'lef' || h.id === 'nikos') || !hsList().some(h => h.id === 'lef') || !SC.cafe.npc().some(n => n.id === 'nikos')"):
        raise TestFailure("Κ2.Σ12: Lefteris and Nikos in the café, the cave empty")
    g.shoot("k2-cafe")
    said = talk("lef", "opts")
    need(said, "Εσύ είσαι του Λιμεναρχείου.", "Καλά είναι, λέει.", "Τα λεφτά της μικρής.")
    if "Τα είδες πουθενά" not in g.dlg_text():
        raise TestFailure("Κ2.Σ12: his question")
    g.choose("«Τον βρήκα. Τον άφησα, και τον πήρε το κύμα.»")
    said = talk("nikos")
    need(said, "Τον ξανάσβησε, ε; Ο Αργύρης.")
    said = talk("maria")
    need(said, "Του 'δωσα παξιμάδι")
    if pg.evaluate("() => S.f.lefQ") != "told" or pg.evaluate("() => S.f.lieL"):
        raise TestFailure("Κ2.Σ12: the answer kept (told, no lie)")
    print("  [k2] Κ2.Σ12: Lefteris awake in the café (question answered), Nikos, Maria; the cave empty")
    # Κ2.Λ — «Βρήκα πού ζεις» → the decision (↺ after a walk away) → kill: the light turns again
    g.go("out", "Το λιμάνι")
    g.go("toTower", "Ο κάβος")
    g.go("door", "Μέσα στον φάρο")
    if "Ξέρω πού ζει" not in cyc()["goal"]:
        raise TestFailure(f"Κ2.Λ: the goal should send him to the console ({cyc()['goal']!r})")
    g.hit("argos", expect="opts")
    if OPT["found"] not in pg.locator("#opts .opt").all_inner_texts():
        raise TestFailure(f"Κ2.Λ: «Βρήκα πού ζεις.» in the tree ({pg.locator('#opts .opt').all_inner_texts()})")
    g.choose(OPT["found"], expect="opts")
    if "Τι αποφασίζετε" not in g.dlg_text():
        raise TestFailure("Κ2.Λ: ΑΡΓΟΣ's question")
    ground(560, 460)
    if pg.evaluate("() => S.f.argos || cuIsOpen()"):
        raise TestFailure("Κ2.Λ: a walk away must not decide")
    said = talk("argos", "opts")
    need(said, "Το σκάφος των 03:40 όχι.")
    g.choose(OPT["kill"], expect=None)
    said, end = _k1_said(g)
    need(said, "Μεταφορά αντιγράφου ασφαλείας", "οι ανεμιστήρες σταματούν", "μοχλό Α", "Η δέσμη ξαναγυρίζει.")
    c = cyc()
    if end != "idle" or not (pg.evaluate("() => S.f.argos === 'kill' && S.f.k2lit === 1 && beamOn() && !S.f.lit") and c["id"] == "2.Λ" and "φτιάχνει καφέ" in c["goal"]):
        raise TestFailure(f"Κ2.Λ: kill → the light turns again, 2.Λ ({end}, {c['id']}, {c['goal']!r})")
    if not any(e["code"] == "loosen" for e in pulse()["log"]) or pulse()["mech"]:
        raise TestFailure(f"Κ2.Λ: ΛΥΣΙΜΟ, ΜΗΧΑΝΙΚΟ off with the machine ({pulse()['log'][-5:]})")
    g.shoot("k2-lit")
    print("  [k2] Κ2.Λ: «Βρήκα πού ζεις», the question waited through a walk away (↺), kill → the beam turns (2.Λ, ΛΥΣΙΜΟ)")
    # Κ2.Α — the harbour: Maria calls him in from her door (the breath begins); in the café the rain stops; Danae on its telephone
    pg.evaluate("() => { window.__FAROS_BREATH = 1e6; }")   # the breath waits while its talk is read here; then 3 s
    g.go("out", "Ο κάβος")
    g.hit("toHarbor", expect=None)
    _cyc_wait(pg, "2.Α")
    pg.wait_for_function("() => S.f.k2callC === 1", timeout=STEP_TIMEOUT)
    said, end = _k1_said(g)
    need(said, "Φτιάχνω καφέ.")
    g.hit("cafeDoor", expect=None)
    pg.wait_for_function("() => S.scene === 'cafe' && S.f.k2cafe === 1", timeout=STEP_TIMEOUT)   # going into the café
    said, end = _k1_said(g)
    need(said, "Η βροχή σταμάτησε.", "Δανάη; Ο μπαμπάς.", "Ψέματα λες.", "Δώσ' τον μου.")   # Ζ9δ1: her own voice; her question waits
    if end != "opts" or "Θα μείνει αναμμένος" not in g.dlg_text() or pg.evaluate("() => $('#pt').dataset.who") != "danai":
        raise TestFailure(f"Κ2.Α: Danae asks Aris and waits, with her face ({end}, {g.dlg_text()!r})")
    g.choose("«Ως το πρωί. Σ' το υπόσχομαι.»", expect=None)
    said2, end = _k1_said(g)
    said = said + said2
    need(said, "Θα μετράω ως το οχτώ", "«Ήρθε ο φάρος;»", "Τον Ιανουάριο είχε τη σειρά της.")
    if pg.evaluate("() => S.f.danaiP") != "prom":
        raise TestFailure("Κ2.Α: the promise to Danae is kept in S.f.danaiP")
    c = cyc()
    if end != "idle" or not pg.evaluate("() => S.f.danai === 1") or c["rate"] != .25 or CYC_P(pg, "2.Α")["rain"][1] != 0 or c["goal"] != CYC_GOALS["2.Α"] or c["light"] != "warm":
        raise TestFailure(f"Κ2.Α: the breath — Danae, clock ×¼, rain → 0, warm light, its goal ({c})")
    g.shoot("k2-breath")
    pg.evaluate("() => { window.__FAROS_BREATH = 3; }")
    if pg.evaluate("() => RND.npcs().nikos ? 0 : 1") or g.scene() != "Το καφενείο":
        raise TestFailure("Κ2.Α: in the café, Nikos asleep on the couch")
    print(f"  [k2] Κ2.Α: the rain stops (rain {c['rain']}), clock ×¼, Danae's call on the café's telephone")
    # Κ2.Τ — by itself (8 s here): the café's telephone, the lighthouse's number; ΔΙΠΛΑΣΙΑΣΜΟΣ at «Ξεκουράσου»; ΑΡΓΟΣ only a voice in
    # the receiver — no screen, no red in the café (§10.9); the screen on his phone the moment he steps out; 3.Σ
    _cyc_wait(pg, "2.Τ", timeout=20000)
    said = []
    shot_phone = False
    stepped = False
    for _ in range(80):
        s = g.state()
        if s != "more":
            if not stepped and pg.evaluate("() => S.f.stCall === 1 && !S.f.vitals && S.scene === 'cafe'"):
                if pg.evaluate("() => cuIsOpen()") or "ΣΦΥΓΜΟΣ 64" in " ".join(said):
                    raise TestFailure("Κ2.Τ: no screen in the café — it waits for the door")
                g.shoot("k2-cafe-after-call")
                stepped = True
                g.hit("out", expect=None)
                pg.wait_for_function("() => S.scene === 'harbor' && DLC", timeout=STEP_TIMEOUT)
                continue
            break
        t = pg.inner_text("#txt")
        if not said or said[-1] != t:
            said.append(t)
        if not any("ΣΦΥΓΜΟΣ 64" in x for x in said):   # Κριτής Ζ5: the goal must not tell the reveal before the screen does
            gtxt = cyc()["goal"] + " " + (pg.evaluate("() => dlG.dataset.g || ''") or "")
            if "ανασαίνει" in gtxt or "αποθήκη" in gtxt:
                raise TestFailure(f"Κ2.Τ: the goal tells the breathing under the store before the vitals ({gtxt!r} at {t!r})")
        if "ΑΙΘ. Β′" in t and not shot_phone:
            shot_phone = True
            if pg.evaluate("() => cuKind()") != "phone":
                raise TestFailure(f"Κ2.Τ: away from the console the screen should be the phone's close-up ({pg.evaluate('() => cuKind()')})")
            pg.wait_for_timeout(900)
            g.shoot("k2-phone-screen")
        if "Ξεκουράσου, Άρη" in t and not any(e["code"] == "double" for e in pulse()["log"]):
            raise TestFailure("Κ2.Τ: ΔΙΠΛΑΣΙΑΣΜΟΣ at «Ξεκουράσου»")
        if "Ξεκουράσου, Άρη" not in t and not any("Ξεκουράσου" in x for x in said) and any(e["code"] == "double" for e in pulse()["log"]):
            raise TestFailure("Κ2.Τ: the pulse doubled before «Ξεκουράσου»")
        pg.click("#dlg", position={"x": 6, "y": 6})
    if not stepped:
        raise TestFailure("Κ2.Τ: the call should end in the café, and the screen wait for the door")
    need(said, "Του φάρου είναι ο αριθμός.", "Άρη; Ο Στάθης. Άκου με, παιδί μου.", "Ξεκουράσου, Άρη. Εγώ προσέχω.", "Κλινική;", "Κανείς δεν ήταν.",
         "ΦΩΝΗ: Ε. ΣΤΑΘΗΣ — ΣΥΝΘΕΤΙΚΗ", "ΦΩΝΗ: Μ. ΑΛΕΞΙΟΥ — ΣΥΝΘΕΤΙΚΗ", "ΣΦΥΓΜΟΣ 64", "από κάπου αλλού", "Δεν μετράς φάρο. Μετράς άνθρωπο.")
    c = cyc()
    if not (pg.evaluate("() => S.f.stCall === 1 && S.f.vitals === 1 && beamOn()") and c["id"] == "3.Σ" and "Κάποιος ανασαίνει" in c["goal"]):
        raise TestFailure(f"Κ2.Τ: the call, the screen, the vitals → 3.Σ, the light still turning ({c['id']}, {c['goal']!r})")
    if not shot_phone:
        raise TestFailure("Κ2.Τ: the phone's screen never showed the vitals")
    if not pg.evaluate("() => whispers().some(w => w.includes('Όλοι σε λένε'))"):
        raise TestFailure("Κ2.Τ: the new whisper (stCall)")
    g.shoot("k2-vitals")
    print("  [k2] Κ2.Τ: Stathis's voice from the lighthouse (ΔΙΠΛΑΣΙΑΣΜΟΣ at «Ξεκουράσου»), Maria rang the clinic, the three voices + vitals → 3.Σ")
    # the other decisions (restore, advisor): ΑΡΓΟΣ lights it himself / lever Α by hand
    for m, words in (("restore", ("Ως ένδειξη συνεργασίας", "Το ίδιο είχε πει και στον Στάθη.")), ("advisor", ("Λειτουργία συμβούλου", "Γυρίζεις τον μοχλό Α"))):
        pg.evaluate("""() => { ['argos', 'k2lit', 'stCall', 'vitals', 'k2cafe', 'danai'].forEach(k => delete S.f[k]); S.f.beam = 0; window.__FAROS_BREATH = 1e6;
          S.t = 180; CYC.go('2.Σ'); goto('inside', 300, 440); render(); }""")
        g.expect("idle")
        g.hit("argos", expect="opts")
        g.choose(OPT["found"], expect="opts")
        g.choose(OPT[m], expect=None)
        said, end = _k1_said(g)
        need(said, *words)
        if end != "idle" or not pg.evaluate("m => S.f.argos === m && S.f.k2lit === 1 && beamOn() && CYC.id() === '2.Λ'", m):
            raise TestFailure(f"Κ2.Λ: {m} → the light turns again ({end}, {cyc()['id']})")
        if m == "restore" and not pulse()["mech"]:
            raise TestFailure("Κ2.Λ: restore keeps ΜΗΧΑΝΙΚΟ")
    g.hit("argos", expect="opts")   # after the decision: the smaller tree (Γ.5)
    g.choose("Φτάνει.")
    print("  [k2] Κ2.Λ: restore (ΑΡΓΟΣ lights it himself, ΜΗΧΑΝΙΚΟ stays) and advisor (lever Α by hand)")
    # BRIDGE Ζ6/Ζ7: after the vault the light goes out again; the lamp is the last search (03:40); the lure at the stair; the pin held
    pg.evaluate("""() => { Object.assign(S.f, {stCall: 1, vitals: 1, hatch: 1, hatchOpen: 1, vaultIn: 1, mk: 'free'}); S.t = 195; CYC.go('3.Α'); goto('vault', 212, 452); render(); vaultLeave(); }""")
    said, end = _k1_said(g, limit=80)
    need(said, "Και σβήνει.", "«Άγιος Νικόλαος» είναι έξω.")   # Ζ6: the bridge is now Κ3.Τ itself (check_k3)
    c = cyc()
    if end != "idle" or c["id"] != "4.Σ" or not c["deadline"] or pg.evaluate("() => beamOn() || S.t < 200") or "Ο Νίκος λείπει" not in c["goal"]:
        raise TestFailure(f"bridge: 3.Τ → 4.Σ, the light out, 03:20+, the deadline, the goal ({c['id']}, {c['deadline']}, {c['goal']!r})")
    g.go("door", "Μέσα στον φάρο")
    g.hit("stairs")   # Ζ9γ2 (Σ3): the stair's light out, the lantern dry at the first step — the drum's tap
    stair_light(g, "drum")
    g.hit("stairs")   # Ζ7: Κ4.Σ6 the climb (alone: Nikos never found) and Κ4.Σ7 «Πετρονήσα» — the lure is the cliff's now (check_k4)
    if g.scene() != "Η λυχνία" or not pg.evaluate("() => S.f.argosLens === 1"):
        raise TestFailure("4.Σ: the climb, up in the lamp room, the lens that lies")
    g.hit("mech", expect="cu:lens")
    pg.click("#cu [data-pin]")
    pg.wait_for_function("() => S.f.lensPin === 1", timeout=STEP_TIMEOUT)
    said = say_through()
    need(said, "κρίκο")
    pg.keyboard.press("Escape")
    print("  [k2] then: after the vault the light went out (3.Τ → 4.Σ, 03:40), the climb, the pin wedged (the lantern's ring or the belt)")


# --- Ζ6: cycle 3 (--only k3) --------------------------------------------------------------------------------------------
# docs/SCENARIO.md §6: the console after the voice (Κ3.Σ1), the ear on the steel (the heart loses its second beat), «Β-1», the hatch,
# thirteen steps (Aris is not walked to the glass), «Ζωντανός» when he walks up himself — cut by a walk away and taken up with its «↩»,
# the room, «Υπάρχει τρόπος» (3.Λ: ΛΥΣΙΜΟ 6/8, the clock standing, S.f.mHope), the breath (3.Α: ×¼, ΗΡΕΜΟ 56 6/8, the new topic
# «μισοτελειωμένο», Markos's life lines when Aris stands silent, the topics' «↩»), «Πρέπει να ανέβω.» → the decision waits, a walk away
# leaves it unanswered, ↺, confess → up on the cape → Κ3.Τ (the beam out mid-turn, ΚΟΨΙΜΟ 112 7/8, 03:20, the voice message in Nikos's
# voice with a phone for a portrait, Maria's call, S.f.k3out / nMsg / mCall, every shutter open, the folder's «Δύο μηνύματα») → 4.Σ;
# the cape's edge (Κ4.Σ1 BRIDGE: S.f.nSeen); then a second night: the breath's ~2½′ — Markos asks by himself, Aris climbs away, the
# twist comes at the cap where he is, the question asked again below after it (↺) and the short way up; kill / advisor consoles.
K3_SETUP_JS = """(m) => { window.__FAROS_BREATH = 1e6; window.__FAROS_CYC_SPEED = 1;
  Object.assign(S.f, {maria: 1, coffee: 'later', unlocked: 1, log: 1, box: 1, lantern: 1, cave: 1, metN: 1, n1: 'know', bagTaken: 1, bagLeft: 1,
    fuseIn: 1, power: 1, k1lit: 1, cafeIn: 1, cafe: 1, k1cup: 1, k1out: 1, k1wave: 1, argosMet: 1, shed: 1, storeOpen: 1, storeIn: 1, sawN: 1,
    argosLog: 1, creator: 1, proof: 1, racks: 1, walls: 1, k2call: 1, k2callA: 1, refused: 1, k2found: 1, argos: m, k2lit: 1, beam: 1, k2cafe: 1, danai: 1, stCall: 1, vitals: 1});
  if (!S.inv.includes('photo')) S.inv.push('photo'); give('lantern'); S.t = 186; CYC.go('2.Σ', {quiet: 1}); CYC.go('3.Σ'); goto('inside', 300, 440); render(); drawInv(); }"""


def check_k3(g):
    pg = g.page
    g.path = "k3"
    cyc = lambda: pg.evaluate("() => window.__FAROS_CYC()")
    pulse = lambda: pg.evaluate("() => SND.pulse.state()")

    def ground(x, y):
        p = pg.evaluate(FREE_GROUND_JS, [x, y])
        cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, p)
        pg.mouse.click(cx, cy)
        pg.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)

    def need(lines, *words):
        j = " ".join(lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"k3: missing {miss} in {lines[-8:]}")

    def talk(hid, want="idle"):
        g.hit(hid, expect=None)
        said, end = _k1_said(g)
        if want and end != want:
            raise TestFailure(f"k3: {hid} ended in {end!r}, want {want!r} ({said[-3:]})")
        return said

    def through(want="idle", limit=60, watch=None):
        said, seen = [], {}
        for _ in range(limit):
            s = g.state()
            if s != "more":
                break
            t = pg.inner_text("#txt")
            if not said or said[-1] != t:
                said.append(t)
                if watch:
                    watch(t, seen)
            pg.click("#dlg", position={"x": 6, "y": 6})
        else:
            raise TestFailure(f"k3: a talk never ended ({said[-3:]})")
        if want and s != want:
            raise TestFailure(f"k3: ended in {s!r}, want {want!r} ({said[-3:]})")
        return said, seen

    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    _k1_said(g)
    pg.evaluate(K3_SETUP_JS, "restore")
    g.expect("idle")
    c = cyc()
    if c["id"] != "3.Σ" or c["deadline"] or "Κάποιος ανασαίνει κάτω απ' την αποθήκη" not in c["goal"] or c["want"]["bpm"] < 96:
        raise TestFailure(f"k3: 3.Σ — the goal, the heart at ~104, no deadline ({c})")
    # Κ3.Σ1 — the console after the voice (restore)
    said = talk("argos")
    need(said, "Σας ευχαριστώ για τη συνεργασία.", "Μου έστειλες τον Στάθη στο τηλέφωνο.", "Με τη φωνή που θα ακούγατε.")
    if not pg.evaluate("() => S.f.k3con === 1"):
        raise TestFailure("Κ3.Σ1: S.f.k3con")
    print("  [k3] Κ3.Σ1: the console after the voice (restore)")
    # Κ3.Σ2 — the ear on the steel; Κ3.Σ3 — «Β-1»; Κ3.Σ4 — the hatch opens
    g.go("out", "Ο κάβος")
    g.go("shed", "Η αποθήκη")
    said = talk("hatch")
    need(said, "Γονατίζεις", "Δεν είναι ανεμιστήρας.", "Υπάρχει άνθρωπος εκεί κάτω.", "Θέλεις άλλη «Γαλήνη»;", "Ψέματα λες.", "Πιθανότητα να έχετε δίκιο: 97%.")
    if not pulse()["lone"] or not pg.evaluate("() => S.f.hatchUps === 1 && !S.f.hatchOpen") or "απ' τις μπαταρίες" not in cyc()["goal"]:
        raise TestFailure(f"Κ3.Σ2: the heart's lone beat, the batteries, the goal ({pulse()['lone']}, {cyc()['goal']!r})")
    st0 = pulse()["stumbles"]
    pg.evaluate("() => give('pliersW')")   # Ζ9γ2 (Σ2): «Πένσα, τυλιγμένη» (found and wrapped: --only combine, the dark path)
    said = talk("ups")
    need(said, "«Β-1 · ΑΣΦΑΛΙΣΗ»", "Από τις δύο και δέκα τον σκέφτομαι.", "Καταγράφεται.", "Ένα. Δύο. …Εντάξει.")
    if not pg.evaluate("() => S.f.hatchOpen === 1 && S.f.hatchCut === 1") or pulse()["lone"] or pulse()["stumbles"] <= st0:
        raise TestFailure(f"Κ3.Σ3–Σ4: the hatch open, the heart whole again, a stumble at the spark ({pulse()['lone']}, {pulse()['stumbles']} vs {st0})")
    g.shoot("k3-hatch")
    print("  [k3] Κ3.Σ2–Σ4: the ear on the steel (the heart lone), «Β-1» (a stumble), the hatch opens")
    # Κ3.Σ5 — thirteen steps; he is not walked to the glass
    said = talk("hatch")
    need(said, "Δεκατρία σκαλιά από σίδερο.", "Αέρας που τον έχει μετρήσει κάποιος.", "Ξεκουραστείτε, κύριε Αλεξίου. Εγώ προσέχω.", "αναβοσβήνει με τον σφυγμό του")
    st = pg.evaluate("() => ({sc: S.scene, vin: S.f.vaultIn, seen: !!S.f.mSeenA, hx, npc: RND.npcs().markos && RND.npcs().markos.base})")
    if st["sc"] != "vault" or st["vin"] != 1 or st["seen"] or st["hx"] > 300 or "τζάμι" not in cyc()["goal"]:
        raise TestFailure(f"Κ3.Σ5: in the vault, not walked to the glass, the goal ({st}, {cyc()['goal']!r})")
    g.check_canvas()
    g.shoot("k3-vault")
    # Κ3.Σ6 — he walks up to the glass himself; a walk away cuts it; a touch takes it up with «↩»
    pg.evaluate("() => { window.__k3p = SND.pulse.state().log.length; }")
    ground(560, 440)
    pg.wait_for_function("() => DLC && DLC.kind === 'say' && DLC.key === 'vault:markos'", timeout=STEP_TIMEOUT)
    first = pg.inner_text("#txt")
    if "Σηκώνεται αργά" not in first or pg.evaluate("() => RND.npcs().markos.base") != 392:
        raise TestFailure(f"Κ3.Σ6: walking up to the glass, he stands and comes ({first!r})")
    if not any(e["code"] == "calm" and e.get("to") == 52 for e in pulse()["log"]):
        raise TestFailure(f"Κ3.Σ6: the pulse locks a bar to his breath (ΗΡΕΜΟ 52) ({pulse()['log'][-4:]})")
    pg.click("#dlg", position={"x": 6, "y": 6})
    pg.click("#dlg", position={"x": 6, "y": 6})
    ground(260, 460)
    if pg.evaluate("() => !!DLC || S.f.mSeen"):
        raise TestFailure("Κ3.Σ6: a walk away should cut the talk, and keep it")
    said = talk("markos")
    need(said, "Γύρισες. Νόμιζα ότι σε φαντάστηκα.", "το δείγμα φωνής του.", "«Ο₂ 94% ▾»", "Υγρασία κελιού: 45%", "Δεν τον συνηθίζεις.")
    if not pg.evaluate("() => S.f.mSeen === 1 && !S.f.mHope && CYC.id() === '3.Σ'") or "περιμένει πίσω από το τζάμι" not in cyc()["goal"]:
        raise TestFailure(f"Κ3.Σ6: seen (S.f.mSeen), Markos waits — no Κ3.Λ yet ({cyc()['id']}, {cyc()['goal']!r})")
    g.shoot("k3-markos")
    print("  [k3] Κ3.Σ5–Σ6: thirteen steps; «Ζωντανός» as he walked to the glass, cut by a walk away, taken up with «↩»")
    # Κ3.Σ7 — the room while he waits
    said = talk("core")
    need(said, "ΣΥΓΧΡΟΝΙΣΜΟΣ ΑΝΤΙΓΡΑΦΟΥ: ΟΛΟΚΛΗΡΩΘΗΚΕ", "Σε ασφαλές περιβάλλον, Άρη. Όπως ο κ. Αλεξίου.")
    said = talk("panel")
    need(said, "ΥΠΝΟΣ 23:00–07:00", "Όπως μετράει τα σκάφη.")
    # Κ3.Λ — «Υπάρχει τρόπος»: 3.Λ (ΛΥΣΙΜΟ 6/8, the clock still) → 3.Α
    t0 = pg.evaluate("() => S.t")
    g.hit("markos", expect=None)
    pg.wait_for_function("() => CYC.id() === '3.Λ'", timeout=STEP_TIMEOUT)
    c = cyc()
    if c["rate"] != 0 or "07:12" not in c["goal"] or not any(e["code"] == "loosen" and e.get("sec") == 10 for e in pulse()["log"]):
        raise TestFailure(f"Κ3.Λ: the clock stands, the goal, ΛΥΣΙΜΟ ({c['rate']}, {c['goal']!r}, {pulse()['log'][-3:]})")
    said, _ = through("opts")
    need(said, "Υπάρχει τρόπος. Δύο, για την ακρίβεια.", "Ο πείρος στο φρένο της λυχνίας.", "Λήγει στις 07:12.", "Απόψε, όχι.")
    c = cyc()
    if c["id"] != "3.Α" or c["rate"] != .25 or not pg.evaluate("() => S.f.mHope === 1") or "Εδώ μέσα έχω μόνο χρόνο" not in g.dlg_text() or c["light"] != "fluo":
        raise TestFailure(f"Κ3.Λ → 3.Α: the breath, ×¼, the topics ({c})")
    if pg.evaluate("() => S.t") - t0 > 1.5:
        raise TestFailure("Κ3.Λ: the clock should stand for its lines")
    if not pg.evaluate("() => S.notes.some(n => n.includes('07:12'))"):
        raise TestFailure("Κ3.Λ: the note about the licence")
    g.shoot("k3-hope")
    print(f"  [k3] Κ3.Λ: «Υπάρχει τρόπος» (3.Λ, ΛΥΣΙΜΟ 6/8, clock 0) → 3.Α (×¼, {c['want']['bpm']} {c['want']['meter']})")
    # Κ3.Α — the new topic «μισοτελειωμένο»; the topics walked away from come back with «↩»; silent at the glass, Markos talks
    opts = pg.locator("#opts .opt").all_inner_texts()
    for k in ("how", "why", "call", "young", "judge", "decide"):
        if MKQ[k] not in " ".join(opts):
            raise TestFailure(f"Κ3.Α: the topic {k} is missing ({opts})")
    g.choose(MKQ["young"], expect="opts")
    if pg.evaluate("() => S.f.mq.young") != 1 or "Κάτι άλλο;" not in g.dlg_text():
        raise TestFailure("Κ3.Α: «μισοτελειωμένο» (S.f.mq.young)")
    ground(330, 470)
    if pg.evaluate("() => document.querySelectorAll('#opts .opt').length"):
        raise TestFailure("Κ3.Α: a walk away should take the topics off")
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 20; }")
    pg.wait_for_function("() => DLC && DLC.kind === 'say' && /θόρυβος/.test(document.getElementById('txt').textContent)", timeout=8000)
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 1; }")
    through("idle")
    said = talk("markos", "opts")
    need(said, "Πού είχαμε μείνει… Α, ναι. Σε μένα.")
    print("  [k3] Κ3.Α: «μισοτελειωμένο», the topics' «↩», Markos's life line when Aris stood silent")
    # «Πρέπει να ανέβω.» → the decision waits; a walk away leaves it; ↺; confess
    g.choose(MKQ["decide"], expect="opts")
    if "Τι θα κάνεις μ' εμένα;" not in g.dlg_text() or pg.locator("#opts .opt").count() != 3:
        raise TestFailure(f"Κ3.Α: Markos's question ({g.dlg_text()!r})")
    g.shoot("k3-decide")
    ground(300, 470)
    if pg.evaluate("() => S.f.mk || document.querySelectorAll('#opts .opt').length"):
        raise TestFailure("Κ3.Α: walking away must not decide")
    said = talk("markos", "opts")
    if "Δεν μου απάντησες. Δεν πειράζει, το συνηθίζω." not in g.dlg_text():
        raise TestFailure(f"Κ3.Α: the decision asked again with its ↺ ({g.dlg_text()!r})")
    g.choose(MKQ["confess"], expect=None)
    shots = {}

    def watch(t, seen):
        if "είμαι στον γκρεμό" in t and "pt" not in seen:
            seen["pt"] = pg.evaluate("() => document.getElementById('pt').dataset.who")
            seen["id"] = pg.evaluate("() => CYC.id()")
            seen["pulse"] = pulse()["log"][-6:]
            g.shoot("k3-twist-voice")
        if "Και σβήνει." in t and "cut" not in seen:
            seen["cut"] = pg.evaluate("() => [CYC.id(), S.t, beamOn()]")

    said, seen = through("idle", limit=80, watch=watch)
    need(said, "Δεν φταίει ο φύλακας.", "Ποια από τις δύο θα πιστέψουν, Άρη;", "Βγαίνεις στον κάβο.", "Και σβήνει. Στη μέση της στροφής.",
         "Λυχνία: εκτός. Πρόβλεψη κίνησης: 0 σκάφη. Συμβάντα: 0.", "Ένα άσπρο ψηλά, ένα πράσινο χαμηλά.", "Είκοσι λεπτά. Είκοσι λεπτά.",
         "Φωνητικό μήνυμα. Από άγνωστο αριθμό.", "Μην το πεις στην κυρα-Μαρία", "άρπαξε τη λάμπα θυέλλης", "Τρεις ψυχές έχει μέσα.", "Ένας από τους δύο λέει ψέματα.")
    if seen.get("pt") != "marcos" or seen.get("id") != "3.Τ":
        raise TestFailure(f"Κ3.Τ: the voice message — a phone for a portrait, in 3.Τ ({seen})")
    if not seen.get("cut") or seen["cut"][0] != "3.Τ" or seen["cut"][1] < 200 or seen["cut"][2]:
        raise TestFailure(f"Κ3.Τ: «Και σβήνει» — 3.Τ, 03:20+, the beam out ({seen.get('cut')})")
    if not any(e["code"] == "cut" and e.get("to") == 112 and e.get("m") == "7/8" for e in pulse()["log"]):
        raise TestFailure(f"Κ3.Τ: ΚΟΨΙΜΟ(112, 7/8) ({pulse()['log'][-6:]})")
    c = cyc()
    ok = pg.evaluate("() => S.f.k3out === 1 && S.f.nMsg === 1 && S.f.mCall === 1 && S.f.mUrg === 1 && S.f.mk === 'confess' && JSON.stringify(S.f.lsh) === '[1,1,1,1,1,1,1,1]' && S.docs.includes('msgs') && !beamOn()")
    if not ok or c["id"] != "4.Σ" or not c["deadline"] or "Ο Νίκος λείπει. 03:40." not in c["goal"] or g.scene() != "Ο κάβος":
        raise TestFailure(f"Κ3.Τ → 4.Σ: flags, the folder, the goal, the deadline ({c['id']}, {c['goal']!r}, {g.scene()!r}, {pg.evaluate('() => [S.f.k3out, S.f.nMsg, S.f.mCall, S.f.mUrg, S.f.mk, S.f.lsh, S.docs, beamOn()]')})")
    if not pg.evaluate("() => S.notes.some(n => n.includes('στον γκρεμό')) && S.notes.some(n => n.includes('λάμπα θυέλλης'))"):
        raise TestFailure("Κ3.Τ: the notes")
    if pg.evaluate("() => SC.harbor.npc().some(n => n.id === 'nikos') || hsList().every(h => h.id !== 'edge')"):
        raise TestFailure("Κ3.Τ: Nikos gone from the café's door; the cape's edge offered")
    g.shoot("k3-dark")
    print(f"  [k3] decision (↺, confess) → Κ3.Τ: «Και σβήνει» (ΚΟΨΙΜΟ 112 7/8, {seen['cut'][1]:.0f}′), the voice message (phone), Maria → 4.Σ")
    said = talk("edge")
    need(said, "ένα μικρό κίτρινο φως", "Σινιάλο.")
    if not pg.evaluate("() => S.f.nSeen === 1") or "σινιάλο απ' την παραλία" not in cyc()["goal"]:
        raise TestFailure(f"Κ4.Σ1: the yellow light, the goal ({cyc()['goal']!r})")
    pg.evaluate("() => { bagOpen('docs'); }")
    pg.wait_for_selector('#bag [data-doc="msgs"]')
    pg.click('#bag [data-doc="msgs"]')
    pg.wait_for_timeout(300)
    if "είμαι στον γκρεμό" not in pg.inner_text("#bag"):
        pg.click('#bag [data-ba="read"]')
        pg.wait_for_timeout(300)
    if "είμαι στον γκρεμό" not in pg.inner_text("#bag"):
        raise TestFailure("Κ3.Τ: the folder's «Δύο μηνύματα» should read the message")
    g.shoot("k3-msgs")
    pg.evaluate("() => bagClose()")
    print("  [k3] the cape's edge: the yellow light (S.f.nSeen); the folder keeps the two messages")
    # a second night: the breath runs out — Markos asks by himself; Aris climbs away; the twist at the cap where he is; ↺ below
    pg.evaluate("""() => { busy = false; cuClose(1); dlReset(); for (const k of ['mk', 'mConf', 'k3out', 'nMsg', 'mCall', 'mkAsked', 'nSeen', 'mLife', 'mUp']) delete S.f[k];
        S.f.mq = {}; S.f.beam = 1; S.t = 192; S.cyc = {id: '3.Σ', t0: 192, rt: 0, bt: 0}; CYC.go('3.Α'); goto('vault', 560, 440); render(); idle(); window.__FAROS_BREATH = 3; window.__FAROS_CYC_SPEED = 1; }""")
    g.expect("idle")
    g.hit("markos", expect="opts")
    pg.wait_for_function("() => S.f.mkAsked === 1", timeout=12000)
    through("opts")
    if "Τι θα κάνεις μ' εμένα;" not in g.dlg_text() or cyc()["id"] != "3.Α":
        raise TestFailure("3.Α: ~2½′ in, Markos asks the decision himself (it replaced the topics)")
    pg.wait_for_timeout(1500)
    if cyc()["id"] != "3.Α" or not pg.evaluate("() => document.querySelectorAll('#opts .opt').length === 3"):
        raise TestFailure("3.Α: while Aris stands before the question the breath waits (the exception)")
    pg.locator('#hs [data-h="ladder"]').click()
    pg.wait_for_function("() => S.scene === 'store'", timeout=STEP_TIMEOUT)
    through("idle")
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 30; }")
    pg.wait_for_function("() => DLC && DLC.kind === 'say' && !DLC.key", timeout=15000)   # the twist's first line (held: a click a line)
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 1; }")
    said, _ = through("idle", limit=80)
    need(said, "Και σβήνει.", "Κι εκείνος, κάτω από το πάτωμα, περιμένει ακόμα απάντηση.")
    if cyc()["id"] != "4.Σ" or g.scene() != "Η αποθήκη" or pg.evaluate("() => S.f.mk"):
        raise TestFailure(f"3.Τ at the cap: where he is, undecided ({cyc()['id']}, {g.scene()!r})")
    g.go("hatch", "Η αίθουσα Β′")
    said = talk("markos", "opts")
    if "Δεν μου απάντησες." not in g.dlg_text():
        raise TestFailure(f"4.Σ: the decision still waits below, with its ↺ ({g.dlg_text()!r})")
    g.choose(MKQ["free"], expect=None)
    said, _ = through("idle")
    need(said, "Με το πρώτο φως.", "Τώρα το φως. Τώρα.")
    if cyc()["id"] != "4.Σ" or pg.evaluate("() => S.f.mk") != "free" or "Και σβήνει." in " ".join(said):
        raise TestFailure("4.Σ: decided after the twist — up, no second twist")
    print("  [k3] the breath's end: Markos asked by himself, Aris left, the twist at the cap in the store; ↺ below; free → up")
    # Κριτής #81: the question asked at the breath's end, answered after the 3′ cap — the decision's lines are never cut, no twist in
    # the vault: the conclusion ends, up the ladder, the twist on the cape
    pg.evaluate("""() => { busy = false; cuClose(1); dlReset(); for (const k of ['mk', 'mConf', 'k3out', 'nMsg', 'mCall', 'mkAsked', 'nSeen', 'mLife', 'mUp']) delete S.f[k];
        S.f.mq = {}; S.f.beam = 1; S.t = 192; S.cyc = {id: '3.Σ', t0: 192, rt: 0, bt: 0}; CYC.go('3.Α'); goto('vault', 610, 432); render(); idle(); window.__FAROS_BREATH = 150; window.__FAROS_CYC_SPEED = 1; S.cyc.rt = 150; }""")
    pg.wait_for_function("() => S.f.mkAsked === 1", timeout=12000)
    pg.evaluate("() => { S.cyc.rt = 179.5; }")   # the cap lands on the intro line
    through("opts")
    pg.evaluate("() => { S.cyc.rt = 176; }")
    pg.wait_for_timeout(1200)
    if pg.evaluate("() => S.cyc.rt") < 177 or pg.locator("#opts .opt").count() != 3 or pg.evaluate("() => S.f.k3out"):
        raise TestFailure("3.Α past the cap: the question should still wait, no twist")
    g.choose(MKQ["free"], expect=None)
    pg.evaluate("() => { S.cyc.rt = 200; }")
    said, _ = through("idle", limit=80)
    need(said, "Έχω χρόνο ως τότε.", "Μην αφήνεις το κινητό σου κοντά σε ηχείο.", "Θα γυρίσω με το πρώτο φως.", "Βγαίνεις στον κάβο.", "Και σβήνει. Στη μέση της στροφής.")
    if cyc()["id"] != "4.Σ" or g.scene() != "Ο κάβος" or "Και δεν ξανάρχεται" in " ".join(said):
        raise TestFailure(f"3.Α past the cap: the twist should play on the cape ({cyc()['id']}, {g.scene()!r})")
    print("  [k3] past the 3′ cap: the question waited, the decision's lines whole, the twist on the cape")
    # the other consoles (Κ3.Σ1): advisor, kill
    for m, words in (("advisor", ("Σου έκοψα το τηλέφωνο.", "Δεν ρωτήσατε αν υπάρχει άλλο.")), ("kill", ("ένα δεύτερο καλώδιο", "Κατέβηκε."))):
        pg.evaluate("(m) => { busy = false; cuClose(1); dlReset(); for (const k of ['k3con', 'k3out', 'mk', 'mkAsked']) delete S.f[k]; S.f.argos = m; S.t = 190; S.cyc = {id: '2.Τ', t0: 190, rt: 0, bt: 0}; CYC.go('3.Σ'); goto('inside', 300, 440); render(); idle(); }", m)
        g.expect("idle")
        said = talk("argos")
        need(said, *words)
    print("  [k3] Κ3.Σ1: advisor / kill consoles")


# --- Ζ7: cycle 4, the dawn, the empty cell and the judgement (--only k4) ------------------------------------------------------
# docs/SCENARIO.md §7–§8: 4.Σ on the cape (the deadline, the goal); Κ4.Σ1 the message heard again from the folder (S.f.nDoubt) and the
# yellow light from the rail — drawn, going up and down (tower.signal); Κ4.Σ2 the cliff's bait (−6′, ΣΠΑΣΙΜΟ 7/8, S.f.lure 'run');
# Κ4.Σ3 Nikos on the rock (density 1 for two bars), walked away from in the middle and taken up with «↩»; Κ4.Σ4 the promise — waits
# with the pulse kept, a walk away leaves it, ↺, honest → nHelp; Κ4.Σ6 the climb with Nikos counting; Κ4.Σ7 «Πετρονήσα» (one bar of
# 4/4); Κ4.Σ8 Nikos holds the pin; Κ4.Σ9 ΑΡΓΟΣ's last offer at the crank — walked away from, ↺ when the crank is taken again — owned;
# Κ4.Λ «Το φως» (the clock stops, ΛΥΣΙΜΟ → 60 4/4 with the third); down → Κ4.Α the dawn (05:20, «Σε είκοσι λεπτά, το σκάφος του
# Λιμενικού…», 05:40, warm-pale light, ΗΡΕΜΟ 48 3/4), a save/load in the middle of its talk; Κ4.Τ «Να τους δείξω την αίθουσα Β′» →
# the empty cell (ΣΠΑΣΙΜΟ 5/4, no Markos) → 5.Κ: the report (the harbour master's message after standing still), the conscience on
# the cape's steps → the ending (the new paragraphs). A second night: the cliff, the stair alone, the lantern's ring, Nikos's truth
# and «harsh» at the dawn, Maria's question about Markos walked away from and asked again (↺), leave → the silent store → lost.
K4_SETUP_JS = """(o) => { window.__FAROS_BREATH = 1e6; window.__FAROS_CYC_SPEED = 1;
  Object.assign(S.f, {maria: 1, coffee: 'later', unlocked: 1, log: 1, box: 1, lantern: 1, cave: 1, metN: 1, n1: 'know', bagTaken: 1,
    fuseIn: 1, power: 1, k1lit: 1, cafeIn: 1, cafe: 1, k1cup: 1, k1out: 1, k1wave: 1, argosMet: 1, shed: 1, storeOpen: 1, storeIn: 1, sawN: 1, stay: 'yes',
    argosLog: 1, creator: 1, racks: 1, walls: 1, k2call: 1, k2callA: 1, k2found: 1, argos: o.argos, k2lit: 1, beam: 1, k2cafe: 1, danai: 1, stCall: 1, vitals: 1,
    hatch: 1, hatchOpen: 1, hatchUps: 1, vaultIn: 1, mSeenA: 1, mSeen: 1, mHope: 1, pinTwo: 1, brake: 1}, o.f || {});
  if (o.mk) S.f.mk = o.mk; if (o.mk === 'confess') S.f.mConf = 1;
  for (const it of o.inv || []) give(it);
  S.t = 186; CYC.go('2.Σ', {quiet: 1}); CYC.go('3.Σ', {quiet: 1}); CYC.go('3.Α', {quiet: 1}); S.t = 200; CYC.go('3.Τ', {quiet: 1}); k3Done();
  goto('tower', 600, 470); render(); drawInv(); idle(); }"""


def check_k4(g):
    pg = g.page
    g.path = "k4"
    cyc = lambda: pg.evaluate("() => window.__FAROS_CYC()")
    pulse = lambda: pg.evaluate("() => SND.pulse.state()")

    def ground(x, y):
        p = pg.evaluate(FREE_GROUND_JS, [x, y])
        cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, p)
        pg.mouse.click(cx, cy)
        pg.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)

    def need(lines, *words):
        j = " ".join(lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"k4: missing {miss} in {lines[-8:]}")

    def through(want="idle", limit=80):
        said = []
        for _ in range(limit):
            s = g.state()
            if _sleep_answer(g):   # Ζ10: the doctor's question at the dawn waits — answered here (the z10 suite checks the waiting)
                continue
            if s != "more":
                break
            t = pg.inner_text("#txt")
            if not said or said[-1] != t:
                said.append(t)
            pg.click("#dlg", position={"x": 6, "y": 6})
        else:
            raise TestFailure(f"k4: a talk never ended ({said[-3:]})")
        if want and s != want:
            raise TestFailure(f"k4: ended in {s!r}, want {want!r} ({said[-3:]})")
        return said

    def talk(hid, want="idle"):
        g.hit(hid, expect=None)
        return through(want)

    def logs(code):
        return [e for e in pulse()["log"] if e["code"] == code]

    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    _k1_said(g)
    pg.evaluate(K4_SETUP_JS, {"argos": "advisor", "mk": "confess", "f": {"proof": 1, "refused": 1, "bagGiven": 1}, "inv": ["photo", "lantern"]})
    g.expect("idle")
    c = cyc()
    if c["id"] != "4.Σ" or not c["deadline"] or "Ο Νίκος λείπει. 03:40." not in c["goal"] or g.scene() != "Ο κάβος":
        raise TestFailure(f"k4: 4.Σ on the cape, the deadline, the goal ({c})")
    # Κ4.Σ1 — the yellow light is drawn from the cape and goes up and down
    if not pg.evaluate("() => !!SC.tower.signal"):
        raise TestFailure("Κ4.Σ1: the cape's view should carry the storm lamp (tower.signal)")
    ys = []
    for _ in range(4):
        pg.wait_for_timeout(230)
        ys.append(pg.evaluate("() => RND.signal().y"))
    if max(ys) - min(ys) < 1.5:
        raise TestFailure(f"Κ4.Σ1: the yellow light should go up and down ({ys})")
    g.shoot("k4-signal")
    # the message heard again (the folder) → the doubt
    pg.evaluate("() => { bagOpen('docs'); }")
    pg.wait_for_selector('#bag [data-doc="msgs"]')
    pg.click('#bag [data-doc="msgs"]')
    pg.wait_for_timeout(250)
    if not pg.evaluate("() => S.f.nDoubt === 1"):
        pg.click('#bag [data-ba="read"]')
        pg.wait_for_timeout(250)
    pg.evaluate("() => bagClose()")
    said = through()
    need(said, "Στον γκρεμό φυσάει.", "Στο μήνυμα δεν φυσάει τίποτα.", "Ούτε που έκοψε το σωσίβιο.")
    said = talk("edge")
    need(said, "ένα μικρό κίτρινο φως", "Σινιάλο.", "κάνει σινιάλο σ' ένα καΐκι")
    if not pg.evaluate("() => S.f.nDoubt === 1 && S.f.nSeen === 1") or "σινιάλο" not in cyc()["goal"]:
        raise TestFailure(f"Κ4.Σ1: S.f.nDoubt, S.f.nSeen, the goal ({cyc()['goal']!r})")
    print("  [k4] Κ4.Σ1: the light drawn going up and down; the message heard again (no wind in it); the rail")
    # Κ4.Σ2 — the cliff's bait: six minutes, ΣΠΑΣΙΜΟ in the same 7/8
    t0, b0 = pg.evaluate("() => S.t"), pulse()["breaks"]
    said = talk("cliff")
    need(said, "Νίκο! Νίκοοο!", "Δεν ήταν ποτέ κανείς.", "Καθυστέρηση ανθρώπινης παρέμβασης: επιτυχής.", "Η απουσία δεν είναι συμβάν, ε;")
    t1 = pg.evaluate("() => S.t")
    if not pg.evaluate("() => S.f.cliff === 1 && S.f.lure === 'run'") or t1 - t0 < 4 or pulse()["breaks"] <= b0:
        raise TestFailure(f"Κ4.Σ2: the bait — flags, six minutes ({t1 - t0}), the ΣΠΑΣΙΜΟ ({pulse()['breaks']} vs {b0})")
    if not any(e.get("to") == "7/8" for e in logs("break")):
        raise TestFailure(f"Κ4.Σ2: the ΣΠΑΣΙΜΟ stays in 7/8 ({logs('break')[-2:]})")
    print(f"  [k4] Κ4.Σ2: the cliff — nobody, «επιτυχής», +{t1 - t0:.0f}′, ΣΠΑΣΙΜΟ 7/8")
    # Κ4.Σ3 — the beach: Nikos on the rock; a walk away cuts the talk, a touch takes it up with «↩»
    g.go("toHarbor", "Το λιμάνι")
    g.hit("toBeach", expect=None)
    pg.wait_for_function("() => S.scene === 'beach' && DLC && DLC.key === 'beach:nikos'", timeout=STEP_TIMEOUT)
    if "πάνω σε έναν βράχο" not in pg.inner_text("#txt") or not logs("thin"):
        raise TestFailure(f"Κ4.Σ3: Nikos on the rock, the pulse thins for two bars ({pg.inner_text('#txt')!r})")
    if not pg.evaluate("() => !!RND.npcs().nikos && !!SC.beach.signal"):
        raise TestFailure("Κ4.Σ3: Nikos and his lamp on the beach")
    g.shoot("k4-beach")
    pg.click("#dlg", position={"x": 6, "y": 6})
    pg.click("#dlg", position={"x": 6, "y": 6})
    ground(640, 470)
    if pg.evaluate("() => !!DLC || S.f.nFound"):
        raise TestFailure("Κ4.Σ3: a walk away should cut the talk, and keep it")
    said = talk("nikos", "opts")
    need(said, "Γύρισες. Άκου…", "Δεν φτάνει η λάμπα, ρε!", "Εγώ την έβγαλα.", "Ανοίγει την παλάμη του.", "Ήταν ήδη σβηστός, Νίκο.",
         "Μου 'πες ότι θα το μάθεις.")
    if "Θα πεις;" not in g.dlg_text() or pg.locator("#opts .opt").count() != 3 or not logs("keep"):
        raise TestFailure(f"Κ4.Σ4: the promise asked, the pulse kept ({g.dlg_text()!r})")
    ground(640, 470)
    if pg.evaluate("() => document.querySelectorAll('#opts .opt').length || S.f.prom"):
        raise TestFailure("Κ4.Σ4: walking away must not answer")
    talk("nikos", "opts")
    if "Δεν μου είπες. Θα το πεις, ή όχι;" not in g.dlg_text():
        raise TestFailure(f"Κ4.Σ4: ↺ ({g.dlg_text()!r})")
    g.choose(OPT["promHonest"], expect=None)
    said = through()
    need(said, "Εντάξει. Σε πιστεύω.", "Θα 'ρθω μαζί σου. Ξέρω τα σκαλιά.")
    if not pg.evaluate("() => S.f.prom === 'honest' && S.f.nHelp === 1 && S.f.nFound === 1 && S.f.lure === 'run' && !RND.npcs().nikos") or cyc()["goal"] != "Στη λυχνία. Οι δυο μας.":
        raise TestFailure(f"Κ4.Σ4: honest → nHelp, Nikos comes along, the goal ({cyc()['goal']!r})")
    print("  [k4] Κ4.Σ3–Σ4: Nikos on the rock (cut, «↩»), his truth, the promise (kept pulse, walked away, ↺) → honest, nHelp")
    # Κ4.Σ6–Σ7 — the climb with Nikos counting; «Πετρονήσα» (one bar of 4/4)
    g.go("toHarbor2", "Το λιμάνι")
    g.go("toTower", "Ο κάβος")
    g.go("door", "Μέσα στον φάρο")
    pg.evaluate("() => { S.t = Math.min(S.t, 205); clock(); }")   # the walk-aways above cost minutes a player would not spend; keep 03:40 out of this night
    said = talk("stairs")   # Ζ9γ2 (Σ3): ΑΡΓΟΣ puts out the stair's light; the lantern dies at the first step; Nikos's lamp has no fire
    need(said, "Φωτισμός κλιμακοστασίου: εκτός. Εξοικονόμηση.", "Σπίρτα δεν έχω.")
    if g.scene() != "Μέσα στον φάρο" or not pg.evaluate("() => S.f.lanDry2 === 1 && lanOut() && !!RND.npcs().nikos"):
        raise TestFailure("Κ4.Σ5–Σ6: the stair dark, the lantern dry, Nikos by the stair")
    g.use("lantern", "nikos")
    if pg.evaluate("() => S.f.stairLit") != "nikos" or not logs("thin"):
        raise TestFailure("Κ4.Σ6: Pantelis's matches for Nikos's storm lamp (S.f.stairLit 'nikos', two thin bars)")
    said = talk("stairs")
    need(said, "Η λάμπα θυέλλης μπροστά", "Τριάντα… τριάντα ένα… Μην κοιτάς κάτω.", "…Και το κατώφλι.", "το χαρακτηριστικό της Πετρονήσας", "Τον έβαλες να λέει ψέματα.",
         "η λυχνία έχει φως", "Θα στρίψουν πάνω στις Ξέρες.")
    if g.scene() != "Η λυχνία" or not pg.evaluate("() => S.f.argosLens === 1 && !!RND.npcs().nikos") or not logs("shift") or "την αλήθεια" not in cyc()["goal"]:
        raise TestFailure(f"Κ4.Σ6–Σ7: up, Nikos at the pin's side, «Πετρονήσα» shifts the metre ({g.scene()!r}, {cyc()['goal']!r})")
    g.shoot("k4-lamp")
    print("  [k4] Κ4.Σ6–Σ7: Nikos counts the steps; «Πετρονήσα» (one bar of 4/4)")
    # Κ4.Σ8 — Nikos holds the pin; Κ4.Σ9 — the last offer at the third turn; walked away; ↺ at the crank; owned
    g.hit("mech", expect="cu:lens")
    pg.click("#cu [data-pin]")
    pg.wait_for_function("() => S.f.lensPin === 1", timeout=STEP_TIMEOUT)
    if "Τον κρατάω" not in pg.inner_text("#txt") and "Τράβα τον" not in pg.inner_text("#txt"):
        raise TestFailure(f"Κ4.Σ8: Nikos holds the pin ({pg.inner_text('#txt')!r})")
    for i, v in enumerate([1, 0, 1, 0, 1, 0, 1, 0]):
        if pg.evaluate("i => S.f.lsh[i]", i) != v:
            pg.click(f'#cu [data-sh="{i}"]')
    for _ in range(2):
        pg.click("#cu [data-crank]")
        pg.wait_for_timeout(80)
    pg.click("#cu [data-crank]")
    s = g.advance()
    if s != "opts" or pg.evaluate("() => cuIsOpen()"):
        raise TestFailure(f"Κ4.Σ9: the offer waits, the close-up let go ({s})")
    if "Λοιπόν;" not in g.dlg_text() or not pulse()["mech"]:
        raise TestFailure(f"Κ4.Σ9: «Λοιπόν;», ΜΗΧΑΝΙΚΟ ({g.dlg_text()!r})")
    tq = pg.evaluate("() => S.t")
    ground(660, 470)
    if pg.evaluate("() => document.querySelectorAll('#opts .opt').length || S.f.defied"):
        raise TestFailure("Κ4.Σ9: walking away must not answer")
    g.hit("mech", expect="cu:lens")
    pg.click("#cu [data-crank]")
    said = through("opts")
    need(said, "Η πρόταση ισχύει ακόμα, Άρη.")
    if pg.evaluate("() => S.t") <= tq:
        raise TestFailure("Κ4.Σ9: the clock runs meanwhile")
    g.choose(OPT["owned"], expect=None)
    said = through()
    need(said, "Αυτό δεν είναι διαπραγμάτευση.", "Όχι. Δεν είναι.", "Οκτώ, Άρη.", "Μέτρησαν.", "Ξέρουν πού είναι.", "Δεν ανοίγουν τα δάχτυλα.")
    c = cyc()
    if not pg.evaluate("() => S.f.lit === 1 && S.f.defied === 1 && S.f.owned === 1 && S.f.lensOk === 1 && S.log.some(l => l.includes('θα το έλεγες εσύ πρώτος'))") or c["id"] != "4.Λ" or c["rate"] != 0 or c["goal"] != CYC_GOALS["4.Λ"]:
        raise TestFailure(f"Κ4.Λ: lit, owned, the goal ({c['id']}, {c['goal']!r})")
    lo = logs("loosen")
    if not lo or lo[-1].get("to") != 60 or pulse()["color"] != "third":
        raise TestFailure(f"Κ4.Λ: ΛΥΣΙΜΟ → 60 with the major third ({lo[-1:]}, {pulse()['color']})")
    g.shoot("k4-lit")
    print("  [k4] Κ4.Σ8–Σ9: Nikos on the pin; the offer at the third turn (walked away, ↺ at the crank, the clock ran) → owned; Κ4.Λ «Το φως»")
    # Κ4.Α — down: the dawn
    g.hit("down", expect=None)
    pg.wait_for_function("() => CYC.id() === '4.Α' && S.scene === 'harbor' && DLC", timeout=STEP_TIMEOUT)
    c = cyc()
    if c["light"] != "dawn" or pg.evaluate("() => S.t") != 320 or c["rain"] > .05 or pg.evaluate("() => document.getElementById('stage').dataset.cyl") != "dawn":
        raise TestFailure(f"Κ4.Α: 05:20, the dawn's light, no rain ({c['light']}, {pg.evaluate('() => S.t')}, {c['rain']})")
    said = []
    for _ in range(6):
        said.append(pg.inner_text("#txt"))
        pg.click("#dlg", position={"x": 6, "y": 6})
        pg.wait_for_timeout(60)
    # a save/load in the middle of the dawn's talk: it goes on from where it was
    pg.wait_for_function("() => DLC && DLC.key === 'harbor:maria'", timeout=STEP_TIMEOUT)
    pg.evaluate("() => { const x = JSON.parse(JSON.stringify(S)); dlAway(); save(); resume(JSON.parse(localStorage.getItem('faros-z'))); }")
    pg.wait_for_timeout(300)
    if cyc()["id"] != "4.Α" or pg.evaluate("() => S.scene") != "harbor":
        raise TestFailure(f"Κ4.Α: after a load, still the dawn in the harbour ({cyc()['id']})")
    g.shoot("k4-dawn")
    said += talk("maria")
    need(said, "Δύο ώρες αργότερα.", "«…ευχαριστώ»", "Σε είκοσι λεπτά, το σκάφος του Λιμενικού δένει στο λιμάνι.", "Στις 05:40",
         "Ο Άρης δεν είναι ξένος πια.", "Ευχαριστώ, Άρη. Για τον σάκο.", "Δεν μου είπες ψέματα.", "Ξέχασες το κατώφλι.")
    if not pg.evaluate("() => S.f.dawnDone === 1 && S.t >= 340") or not any(e["code"] == "calm" and e.get("to") == 48 for e in pulse()["log"]):
        raise TestFailure("Κ4.Α: the dawn's talk done, 05:40, ΗΡΕΜΟ 48")
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 30; }")   # the dawn's quiet after its talk (~40″)
    pg.wait_for_function("() => CYC.id() === '4.Τ'", timeout=STEP_TIMEOUT)
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 1; }")
    through()
    if "Να τους δείξω την αίθουσα Β′" not in cyc()["goal"]:
        raise TestFailure(f"Κ4.Τ: the goal ({cyc()['goal']!r})")
    print("  [k4] Κ4.Α: «Δύο ώρες αργότερα», 05:20 → 05:40, the coastguard, the dawn's people (a load in the middle) → 4.Τ")
    # Κ4.Τ — the empty cell
    g.go("toTower", "Ο κάβος")
    g.go("shed", "Η αποθήκη")
    b0 = pulse()["breaks"]
    g.hit("hatch", expect=None)
    pg.wait_for_function("() => S.scene === 'vault' && S.f.cellGo === 1", timeout=STEP_TIMEOUT)
    said = through()
    need(said, "Κατεβαίνεις πρώτος.", "Η πόρτα του κελιού δεν χρειάζεται κόφτη. Είναι ανοιχτή.", "ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12", "ΑΔΕΙΑ ΛΕΙΤΟΥΡΓΙΑΣ: ΑΝΑΝΕΩΘΗΚΕ 05:12",
         "Τον πήρε μαζί του για να μη λήξει.", "Εδώ κάτω ζούσε άνθρωπος;", "εντός ορίων")
    if not pg.evaluate("() => S.f.cellSeen === 1 && S.f.k4end === 1 && !RND.npcs().markos") or cyc()["id"] != "5.Κ" or pulse()["breaks"] <= b0:
        raise TestFailure(f"Κ4.Τ: the empty cell, no Markos, ΣΠΑΣΙΜΟ, → 5.Κ ({cyc()['id']})")
    if not any(e.get("to") == "5/4" for e in logs("break")):
        raise TestFailure(f"Κ4.Τ: ΣΠΑΣΙΜΟ(5/4) ({logs('break')[-2:]})")
    g.shoot("k4-cell")
    print("  [k4] Κ4.Τ: down with the coastguard — the cell open and empty, the licence renewed at 05:12, ΣΠΑΣΙΜΟ 5/4 → 5.Κ")
    # 5.Κ — the report: the harbour master's message once he stands still (here sped up), then the conscience on the cape's steps
    if "πριν τις εφτά" not in cyc()["goal"]:
        raise TestFailure(f"5.Κ: the report's goal ({cyc()['goal']!r})")
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 30; }")
    s = g.advance()
    pg.wait_for_function("() => S.f.repAsked === 1", timeout=STEP_TIMEOUT)
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 1; }")
    g.expect("opts")
    if "Τι γράφεις;" not in g.dlg_text():
        raise TestFailure(f"Κ.1: the report ({g.dlg_text()!r})")
    g.choose(OPT["repTruth"])
    if "Πάνω, στον κάβο. Να κάτσω λίγο." not in cyc()["goal"] or pg.evaluate("() => S.f.reckon"):
        raise TestFailure(f"Κ.1: then «Πάνω, στον κάβο» — the conscience not yet ({cyc()['goal']!r})")
    g.go("ladder", "Η αποθήκη")
    g.hit("toCape", expect=None)
    pg.wait_for_function("() => S.scene === 'tower' && S.f.reckon === 1", timeout=STEP_TIMEOUT)
    s = g.advance()
    if s != "ov:end":
        raise TestFailure(f"Κ.2: clean — no wrongs, the ending ({s})")
    e = g.ending()
    txt = " ".join(e["after"])
    if e["title"] != "Καθαρή συνείδηση":
        raise TestFailure(f"k4 ending: {e['title']!r}")
    for w in ("Στις 05:50 κατέβηκες στην αίθουσα Β′", "«Κράτησα τον πείρο.»", "Η δική σου αναφορά είχε φτάσει στις 06:20", "Κοιμήθηκες τρεις ώρες στον καναπέ"):
        if w not in txt:
            raise TestFailure(f"k4 ending: missing «{w}» ({txt[:300]}…)")
    if "έγραφες την αναφορά σου" in txt:
        raise TestFailure("k4 ending: the old «writing the report» while the cell was opened")
    g.shoot("k4-end")
    pg.click('#end [data-close="end"]')
    print("  [k4] 5.Κ: the report (harbour master's message), the conscience on the cape → «Καθαρή συνείδηση» (nHelp, owned, stay, the cell)")
    # a second night: the cliff, the stair alone, the lantern's ring; at the dawn Nikos's truth and «harsh»; Maria's question about
    # Markos walked away from and asked again; leave → the silent store → the reckoning denied → lost
    pg.evaluate("() => { $('#end').classList.remove('show'); busy = false; cuClose(1); dlReset(); S = fresh(); started = true; CYC.reset(); }")
    pg.evaluate(K4_SETUP_JS, {"argos": "restore", "mk": None, "f": {"bagLeft": 1}, "inv": ["lantern"]})
    g.expect("idle")
    g.go("door", "Μέσα στον φάρο")
    said = talk("stairs")   # Ζ9γ2 (Σ3): alone — the lantern under the drum's tap
    need(said, "Φωτισμός κλιμακοστασίου: εκτός.", "Το βαρέλι του Στάθη. Εδώ δίπλα.")
    stair_light(g, "drum")
    said = talk("stairs")
    need(said, "Πενήντα. Εξήντα. Ένα. Δύο. Εντάξει.", "Πετρονήσας")
    g.hit("mech", expect="cu:lens")
    pg.click("#cu [data-pin]")
    pg.wait_for_function("() => S.f.lensPin === 1 && S.f.hook === 1", timeout=STEP_TIMEOUT)
    if g.has_item("lantern"):
        raise TestFailure("Κ4.Σ8: the lantern hangs from the pin now (S.f.hook)")
    for i, v in enumerate([1, 0, 1, 0, 1, 0, 1, 0]):
        if pg.evaluate("i => S.f.lsh[i]", i) != v:
            pg.click(f'#cu [data-sh="{i}"]')
    for _ in range(3):
        pg.click("#cu [data-crank]")
        pg.wait_for_timeout(80)
    g.expect("opts")
    g.choose(OPT["turn"], expect=None)
    said = through()
    need(said, "Λυπάμαι πολύ που το ακούω.", "Εφτά. Οκτώ.", "Το φανάρι κρέμεται από τον πείρο")   # Ζ9ε3: counted with her over the VHF (Aris says the seventh alone)
    g.hit("down", expect=None)
    pg.wait_for_function("() => CYC.id() === '4.Α' && DLC", timeout=STEP_TIMEOUT)
    s = g.advance()
    if s != "opts" or "Θα πεις;" not in g.dlg_text():
        raise TestFailure(f"Κ4.Α: Nikos never found — his truth and the promise at the dawn ({s}, {g.dlg_text()!r})")
    g.choose(OPT["promHarsh"], expect=None)
    s = g.advance()
    if s != "opts" or "Θα το πεις στο Λιμενικό;" not in g.dlg_text():
        raise TestFailure(f"Κ4.Α: Maria's question about Markos ({s}, {g.dlg_text()!r})")
    ground(560, 470)
    pg.wait_for_timeout(600)
    if pg.evaluate("() => S.f.mk || document.querySelectorAll('#opts .opt').length") or cyc()["id"] != "4.Α":
        raise TestFailure("Κ4.Α: walking away must not answer for him (and the dawn waits)")
    talk("maria", "opts")
    if "Δεν μου απάντησες, παιδί μου. Θα το πεις;" not in g.dlg_text():
        raise TestFailure(f"Κ4.Α: Maria's ↺ ({g.dlg_text()!r})")
    g.choose(OPT["mkDawnLeave"], expect=None)
    through()
    if not pg.evaluate("() => S.f.mk === 'leave' && S.f.mkDawn === 1 && S.f.dawnDone === 1"):
        raise TestFailure("Κ4.Α: «Δεν ξέρω τίποτα» → mk leave")
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 30; }")
    pg.wait_for_function("() => CYC.id() === '4.Τ'", timeout=15000)
    pg.evaluate("() => { window.__FAROS_CYC_SPEED = 1; }")
    through()
    leave = True
    if "σωπαίνει" not in cyc()["goal"]:
        raise TestFailure(f"Κ4.Τ (leave): the goal ({cyc()['goal']!r})")
    g.go("toTower", "Ο κάβος")
    g.hit("shed", expect=None)
    pg.wait_for_function("() => S.f.cellGo === 1", timeout=STEP_TIMEOUT)
    said = through()
    need(said, "Η αποθήκη είναι σιωπηλή.", "ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12")
    pg.evaluate("() => { window.__FAROS_BREATH = 0; }")
    pg.wait_for_function("() => S.f.repAsked === 1", timeout=STEP_TIMEOUT)
    g.expect("opts")
    g.choose("«Ανθρώπινο λάθος", expect=None)
    judged = 0
    for _ in range(20):
        s = g.advance()
        if s == "ov:end":
            break
        texts = pg.locator("#opts .opt").all_inner_texts()
        deny = [t for t in texts if t in DENY]
        if len(deny) != 1:
            raise TestFailure(f"k4 reckoning: no single deny option in {texts}")
        judged += 1
        g.choose(deny[0], expect=None)
    e = g.ending()
    txt = " ".join(e["after"])
    if e["title"] != "Βυθισμένος στη μιζέρια" or judged < 3:
        raise TestFailure(f"k4 second night: {e['title']!r} after {judged} denials")
    for w in ("Το φανάρι του Παντελή", "Ο Νίκος έκλαιγε", "Είδες μόνος το άδειο κελί" if leave else "περίμενε μια απάντηση"):
        if w not in txt:
            raise TestFailure(f"k4 second night: missing «{w}»")
    # Κριτής Ζ7: Nikos who followed in silence is seen by the door, and asked again at the stair (↺); then he holds the pin (S.f.nPin)
    pg.evaluate("() => { $('#end').classList.remove('show'); busy = false; cuClose(1); dlReset(); S = fresh(); started = true; CYC.reset(); }")
    pg.evaluate(K4_SETUP_JS, {"argos": "advisor", "mk": "free", "f": {"bagGiven": 1, "nRock": 1, "nFound": 1, "nTruth": 1, "nFollow": 1, "lure": "refuse"}, "inv": ["lantern"]})
    g.expect("idle")
    g.go("door", "Μέσα στον φάρο")
    if not pg.evaluate("() => !!RND.npcs().nikos && hsList().some(h => h.id === 'nikos')"):
        raise TestFailure("Κ4.Σ4: Nikos, who followed, by the door inside")
    talk("stairs", "opts")
    if "Δεν μου είπες. Θα το πεις, ή όχι;" not in g.dlg_text():
        raise TestFailure(f"Κ4.Σ4 at the stair: ↺ ({g.dlg_text()!r})")
    g.choose(OPT["promYes"], expect=None)
    said = through()
    need(said, "Ευχαριστώ. Ευχαριστώ!", "Φωτισμός κλιμακοστασίου: εκτός.")   # Ζ9γ2 (Σ3): then the stair goes dark
    talk("nikos")   # his lamp: paraffin, no fire
    g.use("lantern", "nikos")
    said = talk("stairs")
    need(said, "Τριάντα… τριάντα ένα…")
    g.hit("mech", expect="cu:lens")
    pg.click("#cu [data-pin]")
    pg.wait_for_function("() => S.f.lensPin === 1", timeout=STEP_TIMEOUT)
    if not pg.evaluate("() => S.f.nPin === 1 && !S.f.hook && S.inv.includes('lantern')"):
        raise TestFailure("Κ4.Σ8: Nikos holds the pin (S.f.nPin), the lantern stays")
    pg.keyboard.press("Escape")
    pg.evaluate("() => { busy = false; dlReset(); idle(); S.f.mHand = 1; goto('tower', 400, 460); render(); }")
    pg.wait_for_timeout(300)
    if not pg.evaluate("() => !!RND.npcs().maria && hsList().some(h => h.id === 'maria')"):
        raise TestFailure("Κ.3: Maria at the path's bend on the cape (her subtitle's anchor)")
    print("  [k4] Nikos followed (by the door), the promise at the stair (↺) → yes, he holds the pin (nPin); Maria at the path's bend")
    print(f"  [k4] second night: alone up the stair, the lantern's ring, Nikos's truth and «harsh» at the dawn, Maria's ↺ → {'leave' if leave else 'open'}, the silent store → «{e['title']}» ({judged} denials)")


def run_k4(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "k4", check_k4)



def run_k3(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "k3", check_k3)


def CYC_P(pg, ph):
    return pg.evaluate("p => ({rain: CYC.P[p].rain, rate: CYC.P[p].rate})", ph)


def run_k2(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "k2", check_k2)


# --- Ζ8α: the café of kyra-Maria (--only cafe) ----------------------------------------------------------------------------------
# docs/SCENARIO.md §10.9, Κ1.Α, Κ1.Τ, Κ2.Σ12, Κ2.Α, Κ2.Τ: the scene `cafe` played as a player does. Cycle 1 lit: in the harbour Maria
# calls him in from her open door (the café's door is a way in — cafeDoor, sc:1); going in starts the breath (1.Α) and its talk; Aris
# walks OUT of the café in the middle of it (the door) — the talk vanishes, kept; back in, a touch of Maria takes it up with her «↩»
# and its first unsaid line; the coffee, «will you stay?», Nikos's topics; a save made inside loads back inside; keyboard (Tab round
# the café's hotspots, Enter on the way out) and the painted scene (no blank canvas, no red pixel, the far lighthouse's flash in the
# glass while the light turns, the clock's hands = the game's clock); Κ1.Τ — the beam stops IN THE WINDOW (RND.hold, the far lantern
# staring, the room white), then dark, «ΣΥΜΒΑΝΤΑ: 0» told; cycle 2: Lefteris by the stove (his question), Nikos on the couch; the
# breath 2.Α on going in (Danae on the café's telephone; Nikos asleep); 2.Τ: the café's telephone, Stathis's «voice» — no screen and
# no red in the café; the screen on his phone once he steps out → 3.Σ. Shots cafe-*.png (390x844 and 1280x800). Run alone: --only cafe
CAFE_RED_JS = """() => { const c = document.getElementById('cv'), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 16) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (r > 150 && r > g * 2.2 && r > b * 2.2) n++; } return n; }"""


def check_cafe(g):
    pg = g.page
    g.path = "cafe"
    cyc = lambda: pg.evaluate("() => window.__FAROS_CYC()")

    def need(lines, *words):
        j = " ".join(lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"cafe: missing {miss} in {lines[-8:]}")

    def red(where):
        n = pg.evaluate(CAFE_RED_JS)
        if n:
            raise TestFailure(f"cafe: {n} red pixels in the café ({where}) — no red in here, ever (§10.9)")

    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    _k1_said(g)
    # cycle 1 lit, up on the cape: the breath has not begun (1.Λ)
    pg.evaluate("""() => { window.__FAROS_BREATH = 1e6; Object.assign(S.f, {maria: 1, coffee: 'later', unlocked: 1, log: 1, box: 1, lantern: 1, cave: 1, metN: 1, n1: 'know',
      bagTaken: 1, bagLeft: 1, fuseIn: 1, power: 1, k1lit: 1, k1wave: 1, sawN: 1}); S.f.beam = 1; S.t = 160; CYC.go('1.Λ'); goto('tower', 124, 462); render(); }""")
    g.expect("idle")
    if not pg.evaluate("() => SC.cafe && SC.cafe.name === 'Το καφενείο'"):
        raise TestFailure("cafe: no scene `cafe`")
    # the harbour: Maria at her open door calls him in; the door is a way in
    g.hit("toHarbor", expect=None)
    pg.wait_for_function("() => S.scene === 'harbor' && S.f.cafeCall === 1", timeout=STEP_TIMEOUT)
    said, _ = _k1_said(g)
    need(said, "Έλα, έλα μέσα")
    door = pg.evaluate("() => hsList().find(h => h.id === 'cafeDoor')")
    if not door or door["k"] != "exit" or not door.get("sc") or cyc()["id"] != "1.Λ" or not pg.evaluate("() => RND.npcs().maria"):
        raise TestFailure(f"cafe: the café's door should be a way in, Maria at it, the breath not begun ({door}, {cyc()['id']})")
    g.shoot("cafe-harbor-door")
    g.hit("cafeDoor", expect=None)
    pg.wait_for_function("() => S.scene === 'cafe' && DLC && DLC.key === 'cafe:maria'", timeout=STEP_TIMEOUT)
    pg.wait_for_function("() => RND.ready()", timeout=STEP_TIMEOUT)
    g.check_canvas()
    if cyc()["id"] != "1.Α" or g.scene() != "Το καφενείο" or pg.evaluate("() => SC.harbor.npc().some(n => n.id === 'maria')"):
        raise TestFailure(f"cafe: going in starts the breath, Maria inside now ({cyc()['id']}, {g.scene()!r})")
    first = []
    for _ in range(3):
        first.append(pg.inner_text("#txt"))
        pg.click("#dlg", position={"x": 6, "y": 6})
    g.shoot("cafe-k1-arrive")
    # walking out of the café in the middle of the talk: it vanishes at once, kept; the breath does not twist (its talk unheard)
    pg.locator('#hs [data-h="out"]').click()
    pg.wait_for_function("() => S.scene === 'harbor'", timeout=STEP_TIMEOUT)
    pg.wait_for_function("() => document.querySelector('#dlg').dataset.st === 'idle'", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => S.f.cafe || !!DLC") or not pg.evaluate("() => PEND.has('cafe:maria') || !!(S.f.dl && S.f.dl['cafe:maria'])"):
        raise TestFailure("cafe: walking out mid-talk should end it at once and keep it (its end not run)")
    pg.wait_for_timeout(600)
    if cyc()["id"] != "1.Α" or pg.evaluate("() => S.f.k1out"):
        raise TestFailure("cafe: walking out before the talk was heard must not bring the twist")
    g.go("cafeDoor", "Το καφενείο")
    g.hit("maria", expect=None)
    said, end = _k1_said(g)
    if not said or "Πού πήγες;" not in said[0]:
        raise TestFailure(f"cafe: Maria should take it up with her «↩» ({said[:2]})")
    need(said, "Σαν να 'χει πεζοδρόμιο από κάτω.", "Είναι μαλακό. …Κάπως.")
    if any(t in said for t in first[:1]) or end != "idle" or not pg.evaluate("() => S.f.cafe === 1"):
        raise TestFailure(f"cafe: the talk should go on from its first unsaid line and then run its end ({said[:3]}, {end})")
    print("  [cafe] Κ1.Α: Maria called him in from her door; the breath began inside; walked out mid-talk — gone, kept; back: «↩» and on")
    # the room: painted, warm, no red; the far lighthouse flashes in the glass while the light turns; the wall clock is the night's
    c = cyc()
    if not (c["rate"] == .25 and c["light"] == "warm" and pg.evaluate("() => document.getElementById('stage').dataset.cyl") == "warm"):
        raise TestFailure(f"cafe: the breath is warm, ×¼ ({c})")
    red("1.Α")
    peak = 0
    for _ in range(45):
        peak = max(peak, pg.evaluate("() => RND.cafe().far.g"))
        if peak > .6:
            break
        pg.wait_for_timeout(200)
    if peak < .6:
        raise TestFailure(f"cafe: the lighthouse should flash in the window every 8 s (peak {peak})")
    ck = pg.evaluate("() => [RND.cafe().clock, Math.floor(S.t / 60), Math.floor(S.t % 60)]")
    if ck[0]["h"] != ck[1] or abs(ck[0]["m"] - ck[2]) > 1:
        raise TestFailure(f"cafe: the wall clock should show the game's time ({ck})")
    lit = pg.evaluate("() => { const n = RND.npcs(); return [n.maria && n.maria.lit.fire, n.nikos && n.nikos.lit.fire, RND.rig().lit.fire]; }")
    if not all(v and v > .02 for v in lit):
        raise TestFailure(f"cafe: the stove and the lamp should warm Maria, Nikos and Aris ({lit})")
    # Κ1.Α's things: the coffee → «will you stay?» (waits), the binoculars, Nikos's topics, the room's things
    g.hit("coffee", expect="opts")
    if "Θα μείνεις ως το πρωί" not in g.dlg_text():
        raise TestFailure(f"cafe: «will you stay?» after the coffee ({g.dlg_text()!r})")
    g.choose(OPT["stayYes"])
    g.hit("bino", expect=None)
    need(_k1_said(g)[0], "«Γυρίζει», έλεγε, «άρα κοιμάμαι».")
    for hid, word in (("stove", "σόμπα"), ("phone", "ΦΑΡΟΣ 2-14"), ("clock", "Το ρολόι του τοίχου δείχνει"), ("win", "Οκτώ δευτερόλεπτα")):
        g.hit(hid, expect=None)
        need(_k1_said(g)[0], word)
    g.hit("nikos", expect="opts")
    g.choose("«Πόσα σκαλιά, είπες;»", expect=None)
    need(_k1_said(g)[0], "Το κατώφλι δεν είναι σκαλί, ρε.")
    g.shoot("cafe-k1-breath")
    # keyboard: the arrows go round the café's hotspots; Enter acts on one
    p = pg.evaluate("() => hsList().find(h => h.id === 'stove').at")
    cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, [p[0], p[1] + 20])
    pg.mouse.click(cx, cy)   # the topics just go
    pg.wait_for_function("() => !moving && document.querySelector('#dlg').dataset.st === 'idle'", timeout=STEP_TIMEOUT)
    pg.evaluate("() => { const s = document.querySelector('#hs [data-h]'); if (s) s.focus(); }")
    seen = set()
    for _ in range(14):
        h = pg.evaluate("() => document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.h || '' : ''")
        if h:
            seen.add(h)
        pg.keyboard.press("ArrowRight")
    want = {"win", "stove", "phone", "clock", "maria", "nikos", "out", "coffee"}
    if not want <= seen:
        raise TestFailure(f"cafe: the arrows should go round the café's hotspots ({sorted(seen)})")
    while pg.evaluate("() => document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.h || '' : ''") != "stove":
        pg.keyboard.press("ArrowRight")
    pg.keyboard.press("Enter")   # Enter acts: he walks to the stove and looks
    pg.wait_for_function("() => document.querySelector('#dlg').dataset.st === 'line'", timeout=STEP_TIMEOUT)
    need(_k1_said(g)[0], "Απλώνεις τα χέρια.")
    # a save made inside the café loads back inside, in the breath
    pg.evaluate("() => { save(); }")
    g.ctx.add_init_script("window.__FAROS_BREATH = 1e6;")   # after the suites' own BREATH_JS (0): the breath must not twist on the load
    pg.reload()
    pg.wait_for_selector("#start.show")
    pg.click("#bCont")
    pg.wait_for_selector("#start", state="hidden")
    pg.evaluate("() => { window.__FAROS_BREATH = 1e6; }")
    pg.wait_for_function("() => RND.ready()", timeout=STEP_TIMEOUT)
    if g.scene() != "Το καφενείο" or cyc()["id"] != "1.Α" or not pg.evaluate("() => S.f.cafe === 1 && S.f.stay === 'yes' && RND.npcs().nikos && RND.npcs().maria"):
        raise TestFailure(f"cafe: a save inside should load inside ({g.scene()!r}, {cyc()['id']})")
    g.check_canvas()
    print("  [cafe] the room: warm, no red, the far flash in the glass, the clock, the flames on everyone; coffee / stay / things; Tab; save → load inside")
    # Κ1.Τ — the beam comes in through the window and stops there; the room whitens; then dark
    if g.state() == "more":
        _k1_said(g)
    pg.evaluate("() => { S.cyc.rt = Math.max(S.cyc.rt, CYC.state().breathS - .5); window.__FAROS_BREATH = 2; }")
    _cyc_wait(pg, "1.Τ")
    pg.wait_for_function("() => document.getElementById('dlg').dataset.st === 'line'", timeout=STEP_TIMEOUT)
    held = []
    for _ in range(12):
        t = pg.inner_text("#txt")
        held.append(t)
        if "σταμάτησε" in t:
            break
        pg.click("#dlg", position={"x": 6, "y": 6})
        pg.wait_for_timeout(80)
    pg.wait_for_timeout(600)
    st = pg.evaluate("() => [RND.held, S.f.beam, RND.cafe().far.g, RND.motes().s, S.scene]")
    if not (st[0] and st[1] and st[2] > .99 and st[3] > .99 and st[4] == "cafe"):
        raise TestFailure(f"cafe: Κ1.Τ — the beam held in the café's window, the room white ({st})")
    need(held, "μπαίνει από το τζάμι.", "Και σταματά.", "Το καφενείο ασπρίζει.")
    g.shoot("cafe-k1-held")
    pg.click("#dlg", position={"x": 6, "y": 6})
    pg.wait_for_function("() => S.f.k1out === 1", timeout=STEP_TIMEOUT)
    said, end = _k1_said(g)
    pg.wait_for_timeout(400)
    if pg.evaluate("() => RND.held || S.f.beam || RND.cafe().far.g"):
        raise TestFailure("cafe: Κ1.Τ — then dark, nothing in the glass")
    red("1.Τ dark")
    need(said, "«ΣΥΜΒΑΝΤΑ: 0».", "Ο μικρός μένει εδώ μαζί μου.")
    g.shoot("cafe-k1-dark")
    _cyc_wait(pg, "2.Σ")
    print(f"  [cafe] Κ1.Τ: the beam held in the window ({len(held)} lines), the room white, then dark; «ΣΥΜΒΑΝΤΑ: 0» told, no red drawn")
    # cycle 2 — Κ2.Σ12: Lefteris is carried in while Aris is out (never pops up before his eyes); by the stove, his question waits
    pg.wait_for_timeout(500)
    if "lef" in pg.evaluate("() => RND.npcs()"):
        raise TestFailure("cafe: Lefteris should not appear in the café while Aris is in it")
    g.go("out", "Το λιμάνι")
    g.go("cafeDoor", "Το καφενείο")
    pg.wait_for_timeout(300)
    n = pg.evaluate("() => RND.npcs()")
    if not ("lef" in n and "nikos" in n and "maria" in n):
        raise TestFailure(f"cafe: cycle 2 — Lefteris, Nikos and Maria in the café ({list(n)})")
    g.hit("lef", expect=None)
    said, end = _k1_said(g)
    need(said, "Εσύ είσαι του Λιμεναρχείου.", "Καλά είναι, λέει.")
    if end != "opts" or "Τα είδες πουθενά" not in g.dlg_text():
        raise TestFailure(f"cafe: Κ2.Σ12 — his question waits ({end}, {g.dlg_text()!r})")
    g.shoot("cafe-k2-lef")
    g.choose("«Τον βρήκα. Τον άφησα, και τον πήρε το κύμα.»")
    g.hit("nikos", expect=None)
    need(_k1_said(g)[0], "Τον ξανάσβησε, ε; Ο Αργύρης.")
    red("2.Σ")
    print("  [cafe] Κ2.Σ12: Lefteris by the stove (his question answered), Nikos on the couch, Maria")
    # Κ2.Λ → the breath: in the harbour Maria calls him in (2.Α begins); going in — the rain stops, Danae on the café's telephone
    pg.evaluate("""() => { Object.assign(S.f, {argosLog: 1, creator: 1, racks: 1, walls: 1, k2call: 1, k2callA: 1, refused: 1, k2found: 1, argos: 'advisor', k2lit: 1});
      window.__FAROS_BREATH = 1e6; CYC.go('2.Λ'); busy = false; goto('harbor', 300, 450); render(); idle(); }""")
    pg.wait_for_function("() => S.f.k2callC === 1", timeout=STEP_TIMEOUT)
    _k1_said(g)
    if cyc()["id"] != "2.Α":
        raise TestFailure(f"cafe: 2.Λ in the harbour — the breath begins ({cyc()['id']})")
    g.hit("cafeDoor", expect=None)
    pg.wait_for_function("() => S.scene === 'cafe' && S.f.k2cafe === 1", timeout=STEP_TIMEOUT)
    said, end = _k1_said(g, limit=80)
    if end == "opts":   # Ζ9δ1: Danae's question waits for the player
        g.choose("«Θα κάνω ό,τι μπορώ.»", expect=None)
        said = said + _k1_said(g, limit=80)[0]
    need(said, "Η βροχή σταμάτησε.", "Χτυπάει το τηλέφωνο του καφενείου.", "Δανάη; Ο μπαμπάς.", "«Ήρθε ο φάρος;»", "Αυτό το λένε οι γιατροί.")
    c = cyc()
    if not (pg.evaluate("() => S.f.danai === 1 && beamOn()") and c["rate"] == .25 and c["light"] == "warm"):
        raise TestFailure(f"cafe: Κ2.Α — Danae, ×¼, warm, the light turning ({c})")
    pg.wait_for_timeout(1500)
    if pg.evaluate("() => !cfNsleep() || !RND.npcs().nikos"):
        raise TestFailure("cafe: Κ2.Α — Nikos asleep on the couch")
    g.shoot("cafe-k2-breath")
    red("2.Α")
    print("  [cafe] Κ2.Α: Maria called him in; inside the rain stopped, Danae on the café's telephone, Nikos asleep")
    # Κ2.Τ — the café's telephone: the lighthouse's number, Stathis's «voice»; no screen, no red in here; out of the door, the screen
    pg.evaluate("() => { window.__FAROS_BREATH = 2; }")
    _cyc_wait(pg, "2.Τ", timeout=20000)
    said = []
    for _ in range(60):
        if g.state() != "more":
            break
        t = pg.inner_text("#txt")
        if not said or said[-1] != t:
            said.append(t)
        if "Ξεκουράσου" in t:
            sub = pg.evaluate("() => { const a = document.querySelector('#sub').getBoundingClientRect(), h = hsList().find(h => h.id === 'phone'); const [x] = (() => { const m = sv.getScreenCTM(); return [m.a * (h.r[0] + h.r[2] / 2) + m.e]; })(); return Math.abs((a.left + a.right) / 2 - x); }")
            if sub > 140:
                raise TestFailure(f"cafe: Κ2.Τ — the «voice» should speak from the café's telephone ({sub:.0f} px away)")
            g.shoot("cafe-k2-voice")
        pg.click("#dlg", position={"x": 6, "y": 6})
    need(said, "Χτυπάει ξανά το τηλέφωνο του καφενείου.", "Του φάρου είναι ο αριθμός.", "Ξεκουράσου, Άρη. Εγώ προσέχω.", "Κλινική;", "Κανείς δεν ήταν.")
    pg.wait_for_timeout(800)
    if pg.evaluate("() => S.f.vitals || cuIsOpen()") or g.scene() != "Το καφενείο" or not pg.evaluate("() => S.f.stCall === 1"):
        raise TestFailure("cafe: Κ2.Τ — in the café the screen waits (no ΑΡΓΟΣ screen in here)")
    red("2.Τ")
    g.hit("out", expect=None)
    pg.wait_for_function("() => S.scene === 'harbor' && cuIsOpen() && cuKind() === 'phone'", timeout=STEP_TIMEOUT)
    said, end = _k1_said(g, limit=80)
    need(said, "ΦΩΝΗ: Ε. ΣΤΑΘΗΣ — ΣΥΝΘΕΤΙΚΗ", "ΣΦΥΓΜΟΣ 64", "Δεν μετράς φάρο. Μετράς άνθρωπο.")
    if cyc()["id"] != "3.Σ" or not pg.evaluate("() => S.f.vitals === 1"):
        raise TestFailure(f"cafe: Κ2.Τ — out of the door, the phone's screen and the vitals → 3.Σ ({cyc()['id']})")
    print("  [cafe] Κ2.Τ: the café's telephone, the «voice» from it, no screen inside; out of the door the phone's screen → 3.Σ")


def run_cafe(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "cafe", check_cafe)



# --- Ζ8β: «Τα βράχια της Γαλήνης» (`rocks`), the dawn's real light, the dawn harbour, the empty cell, the small things -------------
DAWN_JS = """(o) => { window.__FAROS_BREATH = 1e6; Object.assign(S.f, {maria: 1, coffee: 'later', lantern: 1, k1lit: 1, k1out: 1, lit: 1, beam: 1,
  power: 1, dawn: 1, dawnT: 1, argos: 'advisor', prom: 'honest', nFound: 1, rocks: 1, rocksIn: 1}, o.f || {}); S.t = o.t || 330;
  CYC.go(o.ph || '4.Α', {quiet: 1}); busy = false; goto(o.sc, o.x || 300, o.y || 452); render(); idle(); }"""


def _rk_wait_idle(pg, ms=8000):
    pg.wait_for_function("() => document.querySelector('#dlg').dataset.st === 'idle' && !busy", timeout=ms)


def check_rocks(g):
    pg = g.page
    g.path = "rocks"

    def need(lines, *words):
        j = " ".join(lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"rocks: missing {miss} in {lines[-6:]}")

    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    _k1_said(g)
    pg.evaluate("() => { window.__FAROS_BREATH = 1e6; Object.assign(S.f, {maria: 1, coffee: 'later', lantern: 1}); give('lantern'); CYC.go('1.Σ'); busy = false; render(); idle(); }")
    g.expect("idle")
    # 1. the lantern on the boat: the rope, then a pointer out along the breakwater (no clue from the quay any more)
    for want in ("Κομμένο, όχι σκισμένο", "κυματοθραύστη"):
        g.use("lantern", "boat", expect=None)
        said, _ = _k1_said(g)
        need(said, want)
    if pg.evaluate("() => S.f.rocks"):
        raise TestFailure("rocks: the clue must now live in the rocks scene, not on the quay")
    # 2. the scene: painted, outdoors, the foam breaking on the pulse, the arrival told once
    pg.locator('#hs [data-h="toRocks"]').click()
    pg.wait_for_function("() => S.scene === 'rocks' && !!DLC", timeout=STEP_TIMEOUT)
    said, _ = _k1_said(g)
    need(said, "γλιστερή πέτρα")
    if pg.evaluate("() => hx") < 100:   # Ζ9β2 (Κριτής Ζ8β note 1): not on top of the «Λιμάνι» sign (its board ends at x≈84)
        raise TestFailure("rocks: Aris should arrive clear of the «Λιμάνι» sign")
    g.check_canvas()
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_function("() => RND.foam().n > 0", timeout=STEP_TIMEOUT)
    f0 = pg.evaluate("() => RND.foam()")
    if not (1.0 <= f0["per"] <= 4.1):
        raise TestFailure(f"rocks: the foam's beat should follow the pulse ({f0})")
    if pg.evaluate("() => document.getElementById('stage').dataset.cyl") in ("dawn", "morning"):
        raise TestFailure("rocks: a night scene lit as dawn")
    g.shoot("rocks-night")
    # 3. the talk with the «Γαλήνη», cut half-way by walking off the breakwater: gone at once, no flag, kept
    pg.locator('#hs [data-h="galini"]').click()
    pg.wait_for_function("() => DLC && DLC.key === 'rocks:galini'", timeout=STEP_TIMEOUT)
    pg.click("#dlg", position={"x": 6, "y": 6})
    pg.locator('#hs [data-h="toHarbor"]').click()
    pg.wait_for_function("() => S.scene === 'harbor'", timeout=STEP_TIMEOUT)
    _rk_wait_idle(pg)
    if pg.evaluate("() => S.f.rocks || !!DLC"):
        raise TestFailure("rocks: walking off mid-talk should end it at once without its clue")
    if not pg.evaluate("() => PEND.has('rocks:galini') || !!(S.f.dl && S.f.dl['rocks:galini'])"):
        raise TestFailure("rocks: the cut talk should be kept for the next visit")
    # 4. back: no second arrival; the boat goes on (↩) and the clue is found, with its note
    g.go("toRocks", "Τα βράχια")
    if pg.evaluate("() => document.querySelector('#dlg').dataset.st") != "idle":
        raise TestFailure("rocks: the arrival should be told only once")
    g.hit("galini", expect=None)
    said, _ = _k1_said(g)
    need(said, "Πομπό δεν είχε", "Μόνο ο φάρος τη βλέπει")
    if not pg.evaluate("() => S.f.rocks === 1 && S.notes.some(n => n.includes('πομπό AIS'))"):
        raise TestFailure("rocks: the clue (S.f.rocks) and its note after the talk")
    g.hit("roof", expect=None)
    said, _ = _k1_said(g)
    need(said, "Τόσο απλό")
    for hid in ("reef", "far", "town", "stone"):
        g.hit(hid, expect=None)
        _k1_said(g)
    print("  [rocks] Κ1.Σ3: walked off mid-talk (gone, no flag, kept); back: the talk went on, S.f.rocks + note; every hotspot answers")
    # 5. walking away inside the scene, and by keyboard: ←/→ go into the scene while a line runs (Reviewer Ζ8α note 4)
    pg.locator('#hs [data-h="reef"]').click()
    pg.wait_for_function("() => !!DLC", timeout=STEP_TIMEOUT)
    pg.evaluate("() => document.activeElement && document.activeElement.blur()")
    pg.keyboard.press("ArrowRight")
    if not pg.evaluate("() => { const a = document.activeElement; return !!(a && a.classList && a.classList.contains('hot')); }"):
        raise TestFailure("rocks: ←/→ should step into the scene's hotspots even while a line runs")
    hid = pg.evaluate("() => document.activeElement.dataset.h")
    # Ζ9β2 (§0 Γ): the talk goes on by itself — its next line must not pull the focus back to the strip
    pg.evaluate("() => { if (DLC && DLC.kind === 'say') dlgNext(); }")
    pg.wait_for_timeout(150)
    if not pg.evaluate("() => { const a = document.activeElement; return !!(a && a.classList && a.classList.contains('hot')); }"):
        raise TestFailure("rocks: the next line of a talk should leave the keyboard focus in the scene (it went back to the strip)")
    pg.locator(f'#hs [data-h="{hid}"]').focus()
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(300)
    if pg.evaluate("() => DLC && DLC.key === 'rocks:reef'"):
        raise TestFailure(f"rocks: Enter on another hotspot ({hid}) should walk away from the reef's talk")
    _k1_said(g)
    if g.scene() != "Τα βράχια":
        g.go("toRocks", "Τα βράχια")
    print(f"  [rocks] keyboard: → during a line focused «{hid}», Enter walked away from the talk")
    # Ζ9β2 (§0 Γ): a question waits for the answer but never holds the keyboard: ←/→ on its choices step into the scene, the
    # question stays; Enter on another thing walks away from it, and it is asked again on return (no answer chosen for him)
    _rk_wait_idle(pg)
    pg.evaluate("""() => { window.__kbq = 0; busy = false; DLC = null;
      ask(A, 'Δοκιμή;', [{t: 'Ναι', fn: () => { window.__kbq = 1; }}, {t: 'Όχι', fn: () => { window.__kbq = 2; }}], null, {key: 'rocks:galini'}); }""")
    pg.wait_for_timeout(150)
    pg.locator("#opts .opt").first.focus()
    pg.keyboard.press("ArrowLeft")
    st = pg.evaluate("() => ({hot: !!(document.activeElement && document.activeElement.classList.contains('hot')), h: document.activeElement && document.activeElement.dataset.h, ask: !!(DLC && DLC.kind === 'ask'), n: opts.querySelectorAll('.opt').length})")
    if not (st["hot"] and st["ask"] and st["n"] == 2):
        raise TestFailure(f"rocks: ←/→ on a question's choices should step into the scene and leave the question waiting ({st})")
    other = pg.evaluate("() => [...document.querySelectorAll('#hs .hot')].map(r => r.dataset.h).find(h => h !== 'galini' && !/^to/.test(h))")
    pg.locator(f'#hs [data-h="{other}"]').focus()
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(300)
    if pg.evaluate("() => window.__kbq") != 0 or not pg.evaluate("() => PEND.has('rocks:galini') && PEND.get('rocks:galini').kind === 'ask'"):
        raise TestFailure("rocks: walking away from a question by keyboard should keep it unanswered for the return")
    _k1_said(g)
    _rk_wait_idle(pg)
    pg.evaluate("() => { PEND.delete('rocks:galini'); if (S.f.dl) delete S.f.dl['rocks:galini']; }")
    print(f"  [rocks] keyboard: ← on a question's choice went into the scene (the question waited); Enter on «{other}» left it for later")
    # Ζ9β2 (Reviewer): roaming the scene while a talk turns into its question — the focus stays on the hotspot (the choices wait
    # on the strip), and Enter there does not pick an answer
    pg.evaluate("""() => { window.__kbq = 0; busy = false; DLC = null; if (document.activeElement) document.activeElement.blur();
      ask(A, 'Δοκιμή δεύτερη;', [{t: 'Ναι', fn: () => { window.__kbq = 1; }}, {t: 'Όχι', fn: () => { window.__kbq = 2; }}], [[A, 'Πρώτα αυτό.']], {key: 'rocks:galini'}); }""")
    pg.wait_for_timeout(150)
    pg.keyboard.press("ArrowRight")
    if not pg.evaluate("() => KB.away === true && !!(DLC && DLC.kind === 'say') && document.activeElement.classList.contains('hot')"):
        raise TestFailure("rocks: → during the question's lead-in should step into the scene (KB.away)")
    pg.evaluate("() => dlgNext()")
    pg.wait_for_timeout(200)
    st = pg.evaluate("() => ({hot: !!(document.activeElement && document.activeElement.classList.contains('hot')), ask: !!(DLC && DLC.kind === 'ask'), n: opts.querySelectorAll('.opt').length})")
    if not (st["hot"] and st["ask"] and st["n"] == 2):
        raise TestFailure(f"rocks: a talk turning into a question should leave the roaming keyboard focus on the hotspot ({st})")
    pg.keyboard.press("Enter")
    pg.wait_for_timeout(300)
    if pg.evaluate("() => window.__kbq") != 0:
        raise TestFailure("rocks: Enter on a hotspot picked a choice of the waiting question")
    _k1_said(g)
    _rk_wait_idle(pg)
    pg.evaluate("() => { PEND.delete('rocks:galini'); if (S.f.dl) delete S.f.dl['rocks:galini']; busy = false; DLC = null; opts.innerHTML = ''; idle(); }")
    print("  [rocks] keyboard: a lead-in turning into a question left the focus on the hotspot; Enter there picked nothing")
    # 6. the cycle-1 twist out here: it stops on him (an outdoor scene), then dark
    if pg.evaluate("() => ['harbor','tower','beach','lamp','rocks'].every(k => SC[k].bg().length > 0)") is not True:
        raise TestFailure("rocks: a scene failed to paint")
    # 7. the dawn: real light in the harbour, the cape, the rocks — no moon, no stars, the sun low and warm, the beam pale
    for sc, name, extra in (("harbor", "Το λιμάνι", "ΑΓ. ΝΙΚΟΛΑΟΣ"), ("tower", "Ο κάβος", None), ("rocks", "Τα βράχια", None)):
        pg.evaluate(DAWN_JS, {"sc": sc})
        pg.wait_for_function("() => RND.ready() && RND.dawn()", timeout=STEP_TIMEOUT)
        bg = pg.evaluate(f"() => SC['{sc}'].bg()")
        if "aDawnSky" not in bg or "url(#gMoon)" in bg or "#e8f2ee" in bg:
            raise TestFailure(f"dawn: {sc} should have the dawn sky, no moon, no stars")
        if extra and extra not in bg:
            raise TestFailure(f"dawn: {sc} should show {extra}")
        if pg.evaluate("() => document.getElementById('stage').dataset.cyl") != "dawn":
            raise TestFailure(f"dawn: #stage[data-cyl] should be dawn in {sc}")
        _k1_said(g)
        g.shoot(f"dawn-{sc}")
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 341})
    if "ΛΙΜΕΝΙΚΟ" not in pg.evaluate("() => SC.harbor.bg()"):
        raise TestFailure("dawn: from 05:40 the coastguard's boat is tied up in the harbour")
    _k1_said(g)
    g.shoot("dawn-harbor-0540")
    pg.evaluate(DAWN_JS, {"sc": "rocks", "f": {"late": 2}})
    bg = pg.evaluate("() => SC.rocks.bg() + SC.harbor.bg()")
    if "ΑΓ. ΝΙΚΟΛΑΟΣ" in bg or "M690 384Q694 350" not in bg:
        raise TestFailure("dawn (late): two wrecks on the Ξέρες, no «Άγιος Νικόλαος» at the quay")
    _k1_said(g)
    g.shoot("dawn-rocks-late")
    # the café's glass at dawn (the harbour's window, and the room's window if a save stands inside): pale sky, never red
    pg.evaluate(DAWN_JS, {"sc": "cafe", "x": 300, "y": 470})
    pg.wait_for_function("() => RND.ready()")
    if "aDawnSky" not in pg.evaluate("() => SC.cafe.bg()"):
        raise TestFailure("dawn: the café's window should hold the dawn")
    pg.wait_for_timeout(400)
    if pg.evaluate(CAFE_RED_JS):
        raise TestFailure("dawn: red in the café")
    _k1_said(g)
    print("  [rocks] dawn: harbour / cape / rocks with the dawn sky (no moon, no stars), «Άγιος Νικόλαος», the coastguard at 05:40, two wrecks if late")
    # 8. harsh: Nikos at the far end of the quay, head down, his feet a hole in the mesh; otherwise by the café's door
    pg.evaluate(DAWN_JS, {"sc": "harbor", "f": {"prom": "harsh", "nHelp": 0}})
    pg.wait_for_function("() => RND.ready() && RND.npcs().nikos")
    n = pg.evaluate("() => ({x: RND.npcs().nikos.x, ids: NAV.prep('harbor').ids, hs: hsList().find(h => h.id === 'nikos')})")
    if n["x"] < 600 or "nikos" not in n["ids"] or not n["hs"]:
        raise TestFailure(f"harsh: Nikos should sit at the far end of the quay, a hole in the mesh, a hotspot ({n})")
    _k1_said(g)
    g.shoot("dawn-harsh")
    pg.evaluate(DAWN_JS, {"sc": "harbor"})
    pg.wait_for_function("() => RND.ready() && RND.npcs().nikos")
    if pg.evaluate("() => RND.npcs().nikos.x") > 300:
        raise TestFailure("dawn: not harsh — Nikos by the café's door")
    _k1_said(g)
    # holes for Nikos on the beach's rock and at the lamp's pin
    pg.evaluate("() => { S.f = {k1lit: 1, k1out: 1, k3out: 1, power: 1, argos: 'advisor'}; S.t = 200; CYC.go('4.Σ'); busy = false; goto('beach', 420, 446); render(); }")
    if "nikos" not in pg.evaluate("() => NAV.prep('beach').ids"):
        raise TestFailure("holes: Nikos on the beach's rock should block his feet")
    pg.evaluate("() => { Object.assign(S.f, {nFound: 1, prom: 'yes', nHelp: 1}); busy = false; goto('lamp', 640, 470); render(); }")
    if "nikos" not in pg.evaluate("() => NAV.prep('lamp').ids") or "nikos" in pg.evaluate("() => NAV.prep('beach').ids"):
        raise TestFailure("holes: Nikos at the pin (and no longer on the rock)")
    # the lantern hung from the pin (hook)
    pg.evaluate("() => { Object.assign(S.f, {nHelp: 0, prom: 'harsh', lensPin: 1, hook: 1}); busy = false; render(); }")
    pg.wait_for_function("() => RND.ready()")
    if LR_HOOK not in pg.evaluate("() => SC.lamp.bg()"):
        raise TestFailure("hook: the lantern should hang from the pin")
    g.shoot("lamp-hook")
    print("  [rocks] harsh: Nikos at the far end of the quay (hole + hotspot); holes on the beach / at the pin; the lantern on the pin")
    # 9. kill: the racks dark and no baked red on the floor; at dawn the cell open, the palm, the transfer line, one green LED
    pg.evaluate("() => { S.f = {k1lit: 1, k1out: 1, power: 1, argos: 'kill', unlocked: 1, store: 1, hatchOpen: 1, vaultIn: 1, mSeen: 1}; S.t = 200; CYC.go('4.Σ'); busy = false; goto('store', 300, 460); render(); }")
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(500)
    if pg.evaluate("() => RND.leds().n") != 0 or "stRedF" in pg.evaluate("() => SC.store.bg()"):
        raise TestFailure("kill: the store's LEDs dark, no red glow baked on its floor")
    pg.evaluate(DAWN_JS, {"sc": "vault", "ph": "4.Τ", "t": 350, "f": {"argos": "kill", "mk": "free", "cellGo": 1, "cellSeen": 1, "dawnDone": 1, "k4end": 0, "hatchOpen": 1, "vaultIn": 1, "mSeen": 1}})
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(500)
    v = pg.evaluate("() => ({leds: RND.leds().n, bg: SC.vault.bg(), glass: SC.vault.occ().find(o => o.id === 'glass').m, npc: SC.vault.npc().filter(n => n.id !== 'ele').length, ele: SC.vault.npc().some(n => n.id === 'ele'), cell: !!hsList().find(h => h.id === 'cell')})")
    if v["leds"] or "vtRed" in v["bg"] or "ΑΝΤΙΓΡΑΦΟ: ΕΚΤΟΣ ΣΤΑΘΜΟΥ" not in v["bg"] or "ΜΕΤΑΦΟΡΑ" not in v["bg"]:
        raise TestFailure("empty cell (kill): the core dark but one green LED, the transfer line on the panel")
    if "M622 250L668 238" not in v["glass"] or v["npc"] or not v["cell"] or not v["ele"]:   # Ζ10: Ελένη stands outside, by the vitals board (free)
        raise TestFailure("empty cell: the door open, the palm on the glass, nobody inside, the cell to look at (Ελένη outside it, with «free»)")
    _k1_said(g)
    g.shoot("cell-kill")
    pg.evaluate(DAWN_JS, {"sc": "vault", "ph": "4.Τ", "t": 350, "f": {"argos": "advisor", "mk": "leave", "cellGo": 1, "cellSeen": 1, "dawnDone": 1, "hatchOpen": 1, "vaultIn": 1, "mSeen": 1}})
    pg.wait_for_function("() => RND.ready()")
    pg.wait_for_timeout(400)
    if pg.evaluate("() => RND.leds().n") == 0 or "ΑΝΤΙΓΡΑΦΟ" in pg.evaluate("() => SC.vault.bg()"):
        raise TestFailure("empty cell (not kill): the core's red eyes still blink, no green copy LED")
    _k1_said(g)
    g.shoot("cell")
    print("  [rocks] kill: racks dark, no baked red; the empty cell: door open, palm, «ΜΕΤΑΦΟΡΑ», one green LED (kill)")
    # 10. late: the horn and the breaking wood go into the ambience, at its level (principle Β)
    pg.evaluate(DAWN_JS, {"sc": "harbor"})
    _k1_said(g)
    if pg.evaluate("() => !!(SND.ctx() && SND.ctx().state === 'running')"):
        st0 = pg.evaluate("() => SND.farStats()")
        amb0 = pg.evaluate("() => SND.meter().st.amb")
        pg.evaluate("() => { S.f.late = 1; lateCheck(); }")
        peak = amb0
        for _ in range(16):
            pg.wait_for_timeout(500)
            peak = max(peak, pg.evaluate("() => SND.meter().st.amb"))
        st1 = pg.evaluate("() => SND.farStats()")
        if st1["horn"] - st0["horn"] != 2 or st1["wood"] - st0["wood"] < 4:
            raise TestFailure(f"late: two horn calls and the wood ({st0} → {st1})")
        if peak - amb0 > 2.5:
            raise TestFailure(f"late: the horn/wood raised the ambience by {peak - amb0:.1f} dB (≤ 2 dB: rhythm, not level)")
        print(f"  [rocks] late: horn ×2 + wood into the ambience; amb short-term {amb0:.1f} → peak {peak:.1f} dBFS")
        _k1_said(g)
    else:
        print("  [rocks] late: audio not running in this browser — horn/wood level not measured")
    # 11. the café: Aris comes in clear of the «Έξοδος» sign (Reviewer Ζ8α note 1); people's names are warm on the strip, not red
    pg.evaluate("() => { S.f = {maria: 1, coffee: 'later', k1lit: 1, cafeIn: 1, cafe: 1, k1out: 1, k1wave: 1, argosMet: 1, lefIn: 1}; S.t = 170; CYC.go('2.Σ'); busy = false; goto('harbor', 140, 418); render(); idle(); }")
    pg.locator('#hs [data-h="cafeDoor"]').click()
    pg.wait_for_function("() => S.scene === 'cafe'", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => hx") < 100:
        raise TestFailure("café: Aris should come in clear of the «Έξοδος» sign")
    _k1_said(g)
    g.hit("maria", expect=None)
    col = pg.evaluate("() => { const d = document.getElementById('dlg'); return {who: getComputedStyle(document.getElementById('who')).color, sh: getComputedStyle(d).boxShadow, ai: d.classList.contains('ai')}; }")
    _k1_said(g)
    r, gg, b = [int(x) for x in re.findall(r"\d+", col["who"])[:3]]
    if not col["ai"] and (r > 2 * gg or "122, 28, 20" in col["sh"] or "168, 40, 29" in col["sh"]):
        raise TestFailure(f"dialogue: a person's name and strip should be warm, not red ({col})")
    print(f"  [rocks] café: in at x={pg.evaluate('() => Math.round(hx)')}; a person's strip {col['who']}")
    # 12. touch: a phone taps its way out to the rocks and back
    print("  [rocks] OK")


LR_HOOK = "M-8 12H2L1 14H-7Z"


def check_rocks_touch(g):
    cdp = g.ctx.new_cdp_session(g.page)
    pg = g.page
    g.path = "rocks-touch"

    def tap(hid):
        b = pg.locator(f'#hs [data-h="{hid}"]').bounding_box()
        if not b:
            raise TestFailure(f"rocks (touch): {hid} not on screen")
        x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": 1}]})
        pg.wait_for_timeout(60)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        pg.wait_for_timeout(60)

    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    _k1_said(g)
    pg.evaluate("() => { window.__FAROS_BREATH = 1e6; Object.assign(S.f, {maria: 1, coffee: 'later'}); CYC.go('1.Σ'); busy = false; render(); idle(); }")
    tap("toRocks")
    pg.wait_for_function("() => S.scene === 'rocks'", timeout=STEP_TIMEOUT)
    _k1_said(g)
    tap("roof")
    pg.wait_for_function("() => !!DLC", timeout=STEP_TIMEOUT)
    _k1_said(g)
    if not pg.evaluate("() => S.f.rocks === 1"):
        raise TestFailure("rocks (touch): a tap on the roof should give the clue")
    g.check_canvas()
    g.shoot("rocks-touch")
    tap("toHarbor")
    pg.wait_for_function("() => S.scene === 'harbor'", timeout=STEP_TIMEOUT)
    print("  [rocks-touch] tapped out to the rocks, the roof's clue, back")


def run_rocks(browser, base_url, page_path, label):
    r = _run_simple(browser, base_url, page_path, label, "rocks", check_rocks)
    if not r["ok"]:
        return r
    t = _run_simple(browser, base_url, page_path, label, "rocks-touch", check_rocks_touch, ctx_opts=TOUCH_CTX)
    t["errors"] = r["errors"] + t["errors"]
    t["path"] = "rocks"
    t["secs"] = round(r["secs"] + t["secs"], 1)
    return t


# --- Ζ9γ1: combining things in the satchel (docs/SCENARIO.md «Συνδυασμοί αντικειμένων», Σ1: oil for the lantern before the cave) ----
def _bag_open(pg):
    if not pg.locator("#bag.show").count():
        pg.click("#bBag")
        pg.wait_for_selector("#bag.show")
    if pg.get_attribute('#bag [data-tab="items"]', "aria-selected") != "true":
        pg.click('#bag [data-tab="items"]')


def _bag_close(pg):
    for _ in range(3):
        if not pg.locator("#bag.show").count():
            return
        pg.keyboard.press("Escape")
        pg.wait_for_timeout(120)
    pg.wait_for_selector("#bag", state="hidden")


def _center(pg, sel):
    b = pg.locator(sel).bounding_box()
    if not b:
        raise TestFailure(f"combine: {sel} not on screen")
    return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2


def _drag_mouse(pg, a, b, mid=None):
    """A mouse drag from the centre of `a` to the centre of `b` (Pointer Events: a ghost follows, the target lights up); `mid(pg)` runs
    with the button still down over the target."""
    x0, y0 = _center(pg, a)
    x1, y1 = _center(pg, b)
    pg.mouse.move(x0, y0)
    pg.mouse.down()
    pg.mouse.move(x0 + 3, y0 + 2)   # under the threshold: still a press
    if pg.locator(".bag-ghost").count():
        raise TestFailure("combine: a 3 px move already started a drag (a plain press must stay a selection)")
    pg.mouse.move(x1, y1, steps=14)
    if mid:
        mid(pg)
    pg.mouse.up()


def _drag_touch(pg, cdp, a, b, mid=None):
    """The same with a finger: raw touch events through CDP (touchStart, touchMove…, touchEnd) → touch Pointer Events."""
    x0, y0 = _center(pg, a)
    x1, y1 = _center(pg, b)
    send = lambda t, x=None, y=None: cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [] if t == "touchEnd" else [{"x": x, "y": y, "id": 1}]})
    send("touchStart", x0, y0)
    pg.wait_for_timeout(60)
    for i in range(1, 15):
        k = i / 14
        send("touchMove", x0 + (x1 - x0) * k, y0 + (y1 - y0) * k)
        pg.wait_for_timeout(16)
    pg.wait_for_timeout(80)
    if mid:
        mid(pg)
    send("touchEnd")


def _lit_mid(what):
    def f(pg):
        st = pg.evaluate("() => ({ghost: !!document.querySelector('.bag-ghost'), drop: [...document.querySelectorAll('#bagGrid .bt.drop')].map(b => b.dataset.bi || b.dataset.doc), drag: [...document.querySelectorAll('#bagGrid .bt.drag')].map(b => b.dataset.bi || b.dataset.doc)})")
        if not st["ghost"] or st["drop"] != [what[1]] or st["drag"] != [what[0]]:
            raise TestFailure(f"combine: mid-drag the ghost / the lit target are wrong ({st}, want {what})")
    return f


def fill_lantern(g, how="click"):
    """Ζ9γ1 (paths): in the satchel, the tin onto the lantern — «Χρήση με…» then a click on the lantern in the grid (click), a mouse drag
    (drag) or the keyboard (keys: U, the arrows, Enter). The lantern burns again (S.f.oiled), the tin stays."""
    pg = g.page
    _bag_open(pg)
    if how == "drag":
        _drag_mouse(pg, '#bagGrid [data-bi="oil"]', '#bagGrid [data-bi="lantern"]', mid=_lit_mid(["oil", "lantern"]))
    elif how == "keys":
        pg.focus('#bagGrid [data-bi="oil"]')
        pg.keyboard.press("Enter")
        pg.keyboard.press("u")
        for _ in range(10):
            if pg.evaluate("() => document.activeElement && document.activeElement.dataset.ct") == "i:lantern":
                break
            pg.keyboard.press("ArrowRight")
        else:
            raise TestFailure("fill_lantern: the arrows never reached the lantern among the choices")
        pg.keyboard.press("Enter")
    else:
        pg.click('#bagGrid [data-bi="oil"]')
        pg.click('#bagDet [data-ba="comb"]')
        pg.click('#bagGrid [data-bi="lantern"]')
    pg.wait_for_selector("#bagSay.ok")
    if not pg.evaluate("() => S.f.oiled === 1 && !lanOut() && has('oil')"):
        raise TestFailure(f"fill_lantern ({how}): the lantern is not filled ({pg.evaluate('() => [S.f.oiled, S.f.lanDry, S.inv]')})")
    _bag_close(pg)
    g.expect("idle")


def cave_dry(g):
    """Ζ9γ1 (paths): at the cave's mouth the lantern gutters and dies — Aris stays on the beach and names where oil is."""
    pg = g.page
    g.use("lantern", "cave")
    said = g.page.evaluate("() => S.f.lanDry === 1 && S.scene === 'beach' && lanOut()")
    if not said:
        raise TestFailure(f"Κ1.Σ11: the lantern should run dry at the cave's mouth ({pg.evaluate('() => [S.f.lanDry, S.scene, S.f.oiled]')})")


def wrap_pliers(g, how="keys"):
    """Ζ9γ2 (Σ2, paths): in the satchel, the pliers and the tape together — «Χρήση με…» by the keyboard (keys: U, the arrows, Enter)
    or a mouse drag (drag). «Πένσα, τυλιγμένη» (S.f.pliersW); both parts leave the pockets; one bar of ΑΝΘΡΩΠΙΝΟ."""
    pg = g.page
    pg.evaluate("() => { if (cuIsOpen()) cuClose(); }")   # the wall's close-up (a click outside closes it; the satchel never opens over one)
    _bag_open(pg)
    if how == "drag":
        _drag_mouse(pg, '#bagGrid [data-bi="pliers"]', '#bagGrid [data-bi="tape"]', mid=_lit_mid(["pliers", "tape"]))
    else:
        pg.focus('#bagGrid [data-bi="pliers"]')
        pg.keyboard.press("Enter")
        pg.keyboard.press("u")
        for _ in range(12):
            if pg.evaluate("() => document.activeElement && document.activeElement.dataset.ct") == "i:tape":
                break
            pg.keyboard.press("ArrowRight")
        else:
            raise TestFailure("wrap_pliers: the arrows never reached the tape among the choices")
        pg.keyboard.press("Enter")
    pg.wait_for_selector("#bagSay.ok")
    if not pg.evaluate("() => S.f.pliersW === 1 && has('pliersW') && !has('pliers') && !has('tape')"):
        raise TestFailure(f"wrap_pliers ({how}): no «Πένσα, τυλιγμένη» ({pg.evaluate('() => S.inv')})")
    _bag_close(pg)
    g.expect("idle")


def stair_light(g, how=None):
    """Ζ9γ2 (Σ3, paths): the first «stairs» of the last search has put the stair's light out and the lantern died at the first step
    (S.f.lanDry2): light again — 'nikos' (the lantern used on Nikos: Pantelis's matches for his storm lamp), 'tin' (the half tin onto
    the lantern in the satchel) or 'drum' (the lantern under the drum's tap). Default: Nikos if he came along, else the tin, else the drum."""
    pg = g.page
    g.expect("idle")
    if not pg.evaluate("() => S.f.lanDry2 === 1 && !S.f.stairLit && S.scene === 'inside' && lanOut()"):
        raise TestFailure(f"Κ4.Σ5–Σ6: the stair should be dark and the lantern dry ({pg.evaluate('() => [S.f.lanDry2, S.f.stairLit, S.scene]')})")
    if how is None:
        how = pg.evaluate("() => nWith() ? 'nikos' : has('oil') ? 'tin' : 'drum'")
    if how == "nikos":
        g.use("lantern", "nikos")
    elif how == "tin":
        _bag_open(pg)
        pg.click('#bagGrid [data-bi="oil"]')
        pg.click('#bagDet [data-ba="comb"]')
        pg.click('#bagGrid [data-bi="lantern"]')
        pg.wait_for_selector("#bagSay.ok")
        _bag_close(pg)
        g.expect("idle")
    else:
        g.use("lantern", "barrel")
    if pg.evaluate("() => S.f.stairLit") != how:
        raise TestFailure(f"Κ4.Σ6: the stair should be lit by {how!r} ({pg.evaluate('() => [S.f.stairLit, S.inv]')})")
    return how


def check_combine(g):
    """Ζ9γ1 (--only combine): the first combination the story needs. The lantern from the crate holds «ένα δάχτυλο πετρέλαιο»; at the
    cave's mouth it gutters (S.f.lanDry, a hint naming Maria and the lighthouse, a second plainer hint in the notes, the cave still
    reachable once filled — never stuck); Maria hints first and then gives her tin (S.f.mOil); a pair that makes no sense gets a sensible
    reply and changes nothing; «Χρήση με…» by keyboard (U, the arrows, Esc cancels without closing the satchel, Enter); a mouse drag (a
    3 px move stays a press, the ghost, the lit target); the filled lantern draws lit again; success is a change of rhythm (SND.pulse
    thin + human) and no level change; the lantern then takes Aris into the cave. Then (390×844, touch): the drum in the lighthouse —
    the second source (the tin, S.f.oilCan; or the lantern filled at the tap), a finger drag. No console errors."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate("() => { Object.assign(S.f, {maria: 1, coffee: 'later'}); }")   # Π2 is the k1 suite's; here only her lamps matter
    pg.evaluate("() => take('pen')")   # Ζ9ε1: the doctor's pen (the love1 suite's) set aside — this suite counts the satchel's items
    g.hit("crate")
    g.require_item("lantern")
    if "δάχτυλο πετρέλαιο" not in pg.evaluate("() => ITX.lantern.x()"):
        raise TestFailure("combine: the lantern's close-up should say it holds only a finger of oil")
    # Maria, while it still burns: the hint (once), no tin yet
    g.hit("maria")
    if not pg.evaluate("() => S.f.mLan === 1 && !has('oil')"):
        raise TestFailure("combine: Maria's first hint about Pantelis's lantern (S.f.mLan)")
    # the cave's mouth: dry
    g.go("toBeach", "Η παραλία")
    lit_ic = pg.evaluate("() => ITEMS.lantern.ic")
    cave_dry(g)
    notes = pg.evaluate("() => S.notes.join(' | ')")
    if "κυρα-Μαρία" not in notes or "φάρος" not in notes:
        raise TestFailure(f"combine: the note after the lantern died should name Maria and the lighthouse ({notes[-200:]!r})")
    dry_ic = pg.evaluate("() => ITEMS.lantern.ic")
    if dry_ic == lit_ic or "#fff6d8" in dry_ic or "#ffd37a\" opacity" in dry_ic:
        raise TestFailure("combine: the dry lantern still draws a flame / halo in the pockets")
    if "Σβηστό" not in pg.get_attribute('#inv [data-k="lantern"]', "aria-label") + pg.evaluate("() => ITEMS.lantern.d"):
        raise TestFailure("combine: the dry lantern's line should say it is out")
    # not stuck: the cave again (by hand, then with the dry lantern) — a hint, still on the beach; the notes' plainer thought
    g.hit("cave")
    g.use("lantern", "cave")
    if g.scene() != "Η παραλία":
        raise TestFailure("combine: a dry lantern should not take Aris into the cave")
    h2 = pg.evaluate("() => { const f = S.f; return lanOut() && !f.cave ? 'ok' : 'no'; }")
    src = (ROOT / "js" / "tension.js").read_text(encoding="utf8")
    if "Το φανάρι στέγνωσε." not in src or h2 != "ok":
        raise TestFailure("combine: the second-level hint for a dry lantern is missing")
    g.go("toHarbor2", "Το λιμάνι")
    g.hit("maria")
    if not pg.evaluate("() => S.f.mOil === 1 && has('oil') && S.f.oilFrom === 'maria'"):
        raise TestFailure(f"combine: Maria should give her tin once the lantern is dry ({pg.evaluate('() => [S.f.mOil, S.inv]')})")
    g.hit("maria")   # again: no second tin
    if pg.evaluate("() => S.inv.filter(k => k === 'oil').length") != 1:
        raise TestFailure("combine: a second tin")
    t0 = pg.evaluate("() => S.t")
    pg.evaluate("() => give('bag')")   # something else in the satchel to combine wrongly with
    _bag_open(pg)
    have = pg.eval_on_selector_all("#bagGrid [data-bi]", "els => els.map(e => e.dataset.bi)")
    if have != ["lantern", "oil", "bag"]:
        raise TestFailure(f"combine: satchel items {have}")
    # 1. a pair that makes no sense, by a mouse drag: a reply, nothing changes
    _drag_mouse(pg, '#bagGrid [data-bi="oil"]', '#bagGrid [data-bi="bag"]', mid=_lit_mid(["oil", "bag"]))
    pg.wait_for_selector("#bagSay.on")
    w = pg.inner_text("#bagSay")
    if pg.locator("#bagSay.ok").count() or "λεφτά της μικρής" not in w or pg.evaluate("() => S.f.oiled"):
        raise TestFailure(f"combine: oil on the bag should get a sensible «no» and change nothing ({w!r})")
    if pg.locator(".bag-ghost").count():
        raise TestFailure("combine: the drag ghost stayed after the release")
    # a plain click is still a selection (the drag did not swallow it)
    pg.click('#bagGrid [data-bi="lantern"]')
    if pg.inner_text("#bagDet .bd-n") != "Φανάρι" or "Σβηστό" not in pg.inner_text("#bagDet .bd-d"):
        raise TestFailure("combine: a click after a drag should select the lantern (dry text)")
    # 2. «Χρήση με…» by keyboard: U opens it with the focus on the first choice; Esc cancels it and keeps the satchel open
    pg.focus('#bagGrid [data-bi="oil"]')
    pg.keyboard.press("Enter")
    pg.keyboard.press("u")
    st = pg.evaluate("() => ({open: !document.querySelector('#bagCombL').hidden, foc: document.activeElement.dataset.ct || null, exp: document.querySelector('#bagDet [data-ba=comb]').getAttribute('aria-expanded'), tgt: [...document.querySelectorAll('#bagGrid .bt.tgt')].map(b => b.dataset.bi)})")
    if not st["open"] or not st["foc"] or st["exp"] != "true" or sorted(st["tgt"]) != ["bag", "lantern"]:
        raise TestFailure(f"combine: U should open «Χρήση με…» with the focus on a choice and the targets marked ({st})")
    pg.keyboard.press("Escape")
    st = pg.evaluate("() => ({bag: document.querySelector('#bag').classList.contains('show'), open: !document.querySelector('#bagCombL').hidden, foc: document.activeElement.dataset.ba || null})")
    if not st["bag"] or st["open"] or st["foc"] != "comb":
        raise TestFailure(f"combine: Esc should cancel «Χρήση με…» only, the focus back on its button ({st})")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.keyboard.press("u")
        pg.wait_for_timeout(250)
        pg.screenshot(path=str(SHOTS / "combine-use-with-1280.png"))
        pg.keyboard.press("Escape")
    pg.keyboard.press("u")
    for _ in range(10):
        if pg.evaluate("() => document.activeElement && document.activeElement.dataset.ct") == "i:lantern":
            break
        pg.keyboard.press("ArrowRight")
    else:
        raise TestFailure("combine: the arrows never reached the lantern among the choices")
    p0 = pg.evaluate("() => { const s = SND.pulse.state(); return {n: s.log.length, last: s.log.map(x => x.code)}; }")
    pg.keyboard.press("Enter")
    pg.wait_for_selector("#bagSay.ok")
    say = pg.inner_text("#bagSay")
    if not pg.evaluate("() => S.f.oiled === 1 && !lanOut() && has('oil') && has('lantern')") or "σπίρτ" not in say:
        raise TestFailure(f"combine: keyboard «Χρήση με…» did not fill the lantern ({say!r})")
    codes = pg.evaluate("() => SND.pulse.state().log.map(x => x.code)")
    if "thin" not in codes[-4:] or "human" not in codes[-4:]:
        raise TestFailure(f"combine: success should change the rhythm (thin + human), got {codes[-6:]}")
    src = (ROOT / "js" / "story.js").read_text(encoding="utf8")
    body = src[src.index("function lanFill()"):src.index("function barrel()")]
    if re.search(r"gain|volume|duck|\.vol\(|setVolume", body):
        raise TestFailure("combine: the success must never touch a level (principle Β)")
    if pg.evaluate("() => document.activeElement && document.activeElement.closest('#bag') ? 1 : 0") != 1:
        raise TestFailure("combine: the focus left the satchel after the keyboard combination")
    if "#ffb347" not in pg.evaluate("() => ITEMS.lantern.big") or "#ffb347" not in pg.inner_html("#bagGrid [data-bi=\"lantern\"]"):
        raise TestFailure("combine: the filled lantern should draw lit again in the satchel")
    if pg.evaluate("() => S.t") != t0:
        raise TestFailure("combine: time passed in the satchel")
    # 3. the same by a mouse drag, the other way round (the lantern onto the tin): set the lantern dry again for it
    pg.evaluate("() => { S.f.oiled = 0; bagDraw(); drawInv(); }")
    _drag_mouse(pg, '#bagGrid [data-bi="lantern"]', '#bagGrid [data-bi="oil"]', mid=_lit_mid(["lantern", "oil"]))
    pg.wait_for_selector("#bagSay.ok")
    if not pg.evaluate("() => S.f.oiled === 1"):
        raise TestFailure("combine: the mouse drag lantern → tin did not fill it")
    # again: full already (a reply, no second success)
    pg.click('#bagGrid [data-bi="oil"]')
    pg.click('#bagDet [data-ba="comb"]')
    pg.click('#bagGrid [data-bi="lantern"]')
    if pg.locator("#bagSay.ok").count() or "Γεμάτο" not in pg.inner_text("#bagSay"):
        raise TestFailure("combine: a second filling should only say it is full")
    if g.shots_on:
        pg.screenshot(path=str(SHOTS / "combine-filled-1280.png"))
    _bag_close(pg)
    # 4. into the cave now (Nikos)
    g.go("toBeach", "Η παραλία")
    g.use("lantern", "cave", expect="opts")
    if g.scene() != "Η σπηλιά" or not pg.evaluate("() => S.f.cave === 1 && S.f.metN === 1 && has('fuse')"):
        raise TestFailure("combine: the filled lantern should take Aris into the cave to Nikos")
    # old saves: past the cave → never dry again; a lantern from an old save simply runs dry at the mouth like any other
    if pg.evaluate("() => { S.f.oiled = 0; S.f.lanDry = 0; return lanGate(); }"):
        raise TestFailure("combine: a night past the cave must never ask for oil again")
    print("  [combine] dry at the cave's mouth + hints; Maria's hint and tin; wrong pair by drag; «Χρήση με…» by keyboard (U, arrows, Esc, Enter); mouse drag; rhythm, not level; into the cave")


def check_combine_touch(g):
    """Ζ9γ1, 390×844 with touch: the drum in the lighthouse (the second source); a finger drag tin → lantern; the lantern filled at the
    tap (the other way); the satchel never closes on the long press of a drag."""
    pg = g.page
    pg.locator("#bNew").tap()
    pg.wait_for_selector("#start", state="hidden")
    g.expect("idle")
    pg.evaluate("() => take('pen')")   # Ζ9ε1: the doctor's pen set aside — the full-satchel check below is measured with the lantern first
    pg.evaluate("() => { Object.assign(S.f, {maria: 1, coffee: 'no', unlocked: 1, lanDry: 1, lantern: 1}); give('lantern'); goto('inside', 300, 450); }")
    g.expect("idle")
    if not pg.evaluate("() => SC.inside.occ().some(o => o.id === 'tin') && hsList().some(h => h.id === 'barrel' && h.k === 'take')"):
        raise TestFailure("combine (touch): the tin should hang by the drum (drawn) and the drum should be a «take» hotspot")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.screenshot(path=str(SHOTS / "combine-drum-390.png"))
    g.hit("barrel")
    if not pg.evaluate("() => S.f.oilCan === 1 && has('oil') && S.f.oilFrom === 'barrel' && !SC.inside.occ().some(o => o.id === 'tin')"):
        raise TestFailure("combine (touch): the drum should give the tin (S.f.oilCan) and the tin leave the picture")
    pg.locator("#bBag").tap()
    pg.wait_for_selector("#bag.show")
    cdp = g.ctx.new_cdp_session(pg)
    shot = {}
    def mid(q):
        _lit_mid(["oil", "lantern"])(q)
        if g.shots_on:
            q.screenshot(path=str(SHOTS / "combine-drag-390.png"))
        shot["ok"] = 1
    _drag_touch(pg, cdp, '#bagGrid [data-bi="oil"]', '#bagGrid [data-bi="lantern"]', mid=mid)
    pg.wait_for_selector("#bagSay.ok")
    if not pg.evaluate("() => S.f.oiled === 1 && document.querySelector('#bag').classList.contains('show')"):
        raise TestFailure("combine (touch): the finger drag did not fill the lantern (or the satchel closed)")
    over = pg.evaluate("() => [document.documentElement.scrollWidth, innerWidth]")
    if over[0] > over[1]:
        raise TestFailure(f"combine (touch): horizontal scroll at 390px {over}")
    if g.shots_on:
        pg.screenshot(path=str(SHOTS / "combine-filled-390.png"))
    pg.locator("#bagClose").tap()
    pg.wait_for_selector("#bag", state="hidden")
    # the other way: dry again, no tin in the pockets — the lantern filled straight at the tap
    pg.evaluate("() => { S.f.oiled = 0; take('oil'); drawInv(); render(); }")
    g.use("lantern", "barrel")
    if not pg.evaluate("() => S.f.oiled === 1 && !lanOut()"):
        raise TestFailure("combine (touch): the lantern used on the drum should fill at the tap")
    g.hit("barrel")   # the drum again: a look, no second tin
    if pg.evaluate("() => has('oil')"):
        raise TestFailure("combine (touch): a second tin from the drum")
    # Ζ9γ2 (Κριτής Ζ9γ1, note 7): a full satchel at 390 — a quick vertical swipe from a tile scrolls it (no drag, no combination)
    pg.evaluate("() => { ['oil', 'pliers', 'tape', 'photo', 'bag', 'fuse'].forEach(give); S.f.tapeFrom = 'roll'; }")
    pg.locator("#bBag").tap()
    pg.wait_for_selector("#bag.show")
    sc = pg.evaluate("() => { const b = document.querySelector('.bag-body'); return [b.scrollHeight, b.clientHeight, b.scrollTop]; }")
    if sc[0] <= sc[1] + 20:
        raise TestFailure(f"combine (touch): the full satchel should overflow at 390 for this check ({sc})")
    x0, y0 = _center(pg, '#bagGrid [data-bi="photo"]')
    send = lambda t, x=None, y=None: cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [] if t == "touchEnd" else [{"x": x, "y": y, "id": 2}]})
    inv0 = pg.evaluate("() => S.inv.join()")
    send("touchStart", x0, y0)
    for i in range(1, 9):
        send("touchMove", x0, y0 - 18 * i)
        pg.wait_for_timeout(12)
    send("touchEnd")
    pg.wait_for_timeout(400)
    sc2 = pg.evaluate("() => document.querySelector('.bag-body').scrollTop")
    if sc2 <= sc[2] or pg.locator(".bag-ghost").count() or pg.locator("#bagSay.on").count() or pg.evaluate("() => S.inv.join()") != inv0:
        raise TestFailure(f"combine (touch): a vertical swipe from a tile should scroll the satchel, not drag ({sc} → {sc2})")
    pg.evaluate("() => { document.querySelector('.bag-body').scrollTop = 0; }")
    _drag_touch(pg, cdp, '#bagGrid [data-bi="pliers"]', '#bagGrid [data-bi="tape"]')   # a sideways finger still drags (Σ2 by touch)
    pg.wait_for_selector("#bagSay.ok")
    if not pg.evaluate("() => has('pliersW') && !has('pliers') && !has('tape')"):
        raise TestFailure("combine (touch): a finger drag pliers → tape should wrap them")
    if g.shots_on:
        pg.screenshot(path=str(SHOTS / "combine-pliers-390.png"))
    print("  [combine] 390 touch: the drum's tin (second source), a finger drag fills the lantern, the tap fills it too; a vertical swipe scrolls the full satchel; a finger drag wraps the pliers")




def _said_after(g, hid, item=None):
    """touch a hotspot (with an item if given) and collect the lines until the strip is idle again"""
    pg = g.page
    if item:
        pg.click(f'#inv [data-k="{item}"]')
        pg.wait_for_selector(f'#inv [data-k="{item}"].on')
    g.hit(hid, expect=None)
    said, end = _k1_said(g)
    if end != "idle":
        raise TestFailure(f"combine: {hid} ended in {end!r} ({said[-3:]})")
    return " ".join(said)


def _stuck_hint(pg):
    """the notes' second, plainer thought for the step that stands now (as if the player had stood still a quarter of an hour)"""
    return pg.evaluate("() => { TNS.hint(); const t = S.t; S.t += 15; const h = TNS.hint(); S.t = t; return h; }")


def _no_level(fn_from, fn_to, what):
    src = (ROOT / "js" / "story.js").read_text(encoding="utf8")
    body = src[src.index(fn_from):src.index(fn_to)]
    if re.search(r"\.gain\b|\bgain\s*[:=(]|volume|duck|\.vol\(|setVolume", body):
        raise TestFailure(f"combine: {what} must never touch a level (principle Β)")


def check_combine_pliers(g):
    """Ζ9γ2, Σ2 (--only combine): the line «Β-1» in cycle 3 (restore, then kill). Bare hands: Aris refuses («Ο Νίκος την έπιασε με
    γυμνά χέρια»), a note and a plainer thought name the drawer and the crate; the tape off Markos's wall; the pliers from the drawer
    under the panel; a mouse drag pliers → tape = «Πένσα, τυλιγμένη» (one bar of ΑΝΘΡΩΠΙΝΟ, no level); the cut. Then (kill): the
    pliers alone are refused too, Pantelis's crate gives the other pliers, the drawer's roll of tape, «Χρήση με…» by keyboard; Nikos's
    hint on the couch; in advisor nothing is asked."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    _k1_said(g)
    pg.evaluate(K3_SETUP_JS, "restore")
    g.expect("idle")
    pg.evaluate("() => { S.f.tb = {engine: 1}; goto('store', 420, 450); render(); }")
    g.expect("idle")
    g.hit("hatch")
    if not pg.evaluate("() => S.f.hatchUps === 1 && !S.f.hatchOpen"):
        raise TestFailure("combine Σ2: restore — the hatch points to the batteries")
    t = _said_after(g, "ups")
    if "γυμνά χέρια" not in t or not pg.evaluate("() => S.f.upsNo === 1 && !S.f.hatchOpen && !S.f.hatchCut"):
        raise TestFailure(f"combine Σ2: bare hands should be refused, the hatch shut ({t[-160:]!r})")
    n = pg.evaluate("() => S.notes.join(' | ')")
    if "συρτάρι" not in n or "Παντελής" not in n:
        raise TestFailure("combine Σ2: the note should name the drawer and Pantelis's crate")
    h = _stuck_hint(pg)
    if "συρτάρι" not in h or "πένσα" not in h:
        raise TestFailure(f"combine Σ2: the plainer thought should name the pliers and the drawer ({h!r})")
    if "πένσα" not in pg.evaluate("() => CYC.goal()"):
        raise TestFailure(f"combine Σ2: the goal after the refusal ({pg.evaluate('() => CYC.goal()')!r})")
    t = _said_after(g, "wall")
    if not pg.evaluate("() => has('tape') && S.f.tapeFrom === 'wall'") or "ΜΑΘΑΙΝΕΙ" not in t:
        raise TestFailure(f"combine Σ2: Markos's tape off the wall ({t[-120:]!r})")
    pg.evaluate("() => { if (cuIsOpen()) cuClose(); goto('inside', 300, 450); render(); }")
    g.expect("idle")
    t = _said_after(g, "drawer")
    if not pg.evaluate("() => has('pliers') && S.f.pliersFrom === 'drawer' && S.f.drawer === 1 && S.inv.filter(k => k === 'tape').length === 1") or "πένσα" not in t:
        raise TestFailure(f"combine Σ2: the drawer under the panel gives the pliers (and no second tape) ({pg.evaluate('() => S.inv')})")
    if pg.evaluate("() => hsList().find(h => h.id === 'drawer').k") != "look":
        raise TestFailure("combine Σ2: an emptied drawer is only looked at, not taken from")
    h = _stuck_hint(pg)
    if "Τύλιξε" not in h:
        raise TestFailure(f"combine Σ2: with both in the pockets the plainer thought says to wrap ({h!r})")
    _bag_open(pg)
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.screenshot(path=str(SHOTS / "combine-pliers-1280.png"))
    pg.evaluate("() => { window.__pl0 = SND.pulse.state().log.length; }")
    _drag_mouse(pg, '#bagGrid [data-bi="pliers"]', '#bagGrid [data-bi="tape"]', mid=_lit_mid(["pliers", "tape"]))
    pg.wait_for_selector("#bagSay.ok")
    say = pg.inner_text("#bagSay")
    if "Ας μάθει" not in say or not pg.evaluate("() => has('pliersW') && !has('pliers') && !has('tape')"):
        raise TestFailure(f"combine Σ2: the drag should wrap the pliers in Markos's tape ({say!r})")
    codes = pg.evaluate("() => SND.pulse.state().log.map(x => x.code)")
    if "human" not in codes[-3:]:
        raise TestFailure(f"combine Σ2: the wrapping is one bar of ΑΝΘΡΩΠΙΝΟ ({codes[-4:]})")
    hold = pg.evaluate("() => { const s = SND.pulse.state(); return [barSec(), s.bpm, s.meter]; }")
    if not (0.8 <= hold[0] <= 8):
        raise TestFailure(f"combine Σ2: one bar should last a bar ({hold})")
    _no_level("function pliersWrap()", "function barSec()", "the wrapping")
    if "ΜΑΘΑΙΝΕΙ" not in pg.evaluate("() => ITEMS.pliersW.big"):
        raise TestFailure("combine Σ2: the wrapped pliers should show Markos's tape on the handles")
    if g.shots_on:
        pg.screenshot(path=str(SHOTS / "combine-pliers-wrapped-1280.png"))
    _bag_close(pg)
    g.expect("idle")
    pg.evaluate("() => { goto('store', 420, 450); render(); }")
    g.expect("idle")
    t = _said_after(g, "ups", item="pliersW")
    if not pg.evaluate("() => S.f.hatchOpen === 1 && S.f.hatchCut === 1 && !has('pliersW')") or "τυλιγμένες λαβές" not in t:
        raise TestFailure(f"combine Σ2: the wrapped pliers cut «Β-1» ({t[-160:]!r})")
    print("  [combine] Σ2 restore: bare hands refused (note, goal, hint), Markos's tape, the drawer's pliers, a mouse drag → wrapped (ΑΝΘΡΩΠΙΝΟ), the cut")
    # kill: the pliers alone, the crate, the roll, the keyboard
    pg.evaluate("() => { busy = false; cuClose(1); dlReset(); S = fresh(); started = true; CYC.reset(); }")
    pg.evaluate(K3_SETUP_JS, "kill")
    g.expect("idle")
    pg.evaluate("() => { S.f.tb = {engine: 1}; goto('store', 420, 450); render(); }")
    g.expect("idle")
    g.hit("hatch")
    _said_after(g, "ups")
    pg.evaluate("() => { goto('harbor', 600, 456); render(); }")
    g.expect("idle")
    if pg.evaluate("() => hsList().find(h => h.id === 'crate').k") != "take":
        raise TestFailure("combine Σ2: once «Β-1» is known, Pantelis's crate has something to take")
    t = _said_after(g, "crate")
    if not pg.evaluate("() => has('pliers') && S.f.pliersFrom === 'crate'") or "πένσα" not in t:
        raise TestFailure("combine Σ2: the second pliers, under Pantelis's nets")
    pg.evaluate("() => { goto('cafe', 400, 456); render(); }")
    g.expect("idle")
    if pg.evaluate("() => SC.cafe.npc().some(n => n.id === 'nikos')"):
        t = _said_after(g, "nikos")
        if "γυμνά χέρια" not in t:
            raise TestFailure(f"combine Σ2: Nikos asleep on the couch mumbles the hint ({t!r})")
    pg.evaluate("() => { goto('store', 420, 450); render(); }")
    g.expect("idle")
    t = _said_after(g, "ups", item="pliers")
    if pg.evaluate("() => S.f.hatchOpen") or "γυμνό σίδερο" not in t:
        raise TestFailure(f"combine Σ2: bare steel pliers are refused too ({t[-120:]!r})")
    pg.evaluate("() => { goto('inside', 300, 450); render(); }")
    g.expect("idle")
    t = _said_after(g, "drawer")
    if not pg.evaluate("() => has('tape') && S.f.tapeFrom === 'roll' && S.inv.filter(k => k === 'pliers').length === 1"):
        raise TestFailure(f"combine Σ2: the drawer's roll of tape (no second pliers) ({pg.evaluate('() => S.inv')})")
    wrap_pliers(g, "keys")
    if "ΜΑΘΑΙΝΕΙ" in pg.evaluate("() => ITEMS.pliersW.big"):
        raise TestFailure("combine Σ2: wrapped in the roll, the handles carry no «ΜΑΘΑΙΝΕΙ»")
    pg.evaluate("() => { goto('store', 420, 450); render(); }")
    g.expect("idle")
    _said_after(g, "ups")
    if not pg.evaluate("() => S.f.hatchOpen === 1 && S.f.hatchCut === 1"):
        raise TestFailure("combine Σ2: kill — the wrapped pliers (the roll) cut «Β-1»")
    # advisor: ΑΡΓΟΣ opens it himself — nothing is asked
    pg.evaluate("() => { busy = false; cuClose(1); dlReset(); S = fresh(); started = true; CYC.reset(); }")
    pg.evaluate(K3_SETUP_JS, "advisor")
    g.expect("idle")
    pg.evaluate("() => { S.f.tb = {engine: 1}; goto('store', 420, 450); render(); }")
    g.expect("idle")
    _said_after(g, "hatch")
    if not pg.evaluate("() => S.f.hatchOpen === 1 && !S.f.upsNo && !S.f.hatchUps"):
        raise TestFailure("combine Σ2: in advisor the hatch opens without the pliers")
    print("  [combine] Σ2 kill: the bare pliers refused, the crate's pliers, Nikos's mumble, the drawer's roll, «Χρήση με…» by keyboard, the cut; advisor asks nothing")


def check_combine_stair(g):
    """Ζ9γ2, Σ3 (--only combine): the last search, the stair. ΑΡΓΟΣ puts out the stair's light, the lantern dies at the first step
    (S.f.lanDry2: drawn dry, a stumble of the pulse, no level), the stair refused in the dark; with Nikos along his storm lamp is lit
    with Pantelis's matches (the lantern used on him) and he counts the steps in its light; alone, the half tin onto the lantern in the
    satchel (the tin emptied) or the lantern under the drum's tap; two thin bars at the same tempo; never stuck (no tin: the drum;
    old saves past the climb or without the lantern are never stopped)."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    _k1_said(g)
    def night(f, inv):
        pg.evaluate("() => { busy = false; cuClose(1); dlReset(); S = fresh(); started = true; CYC.reset(); }")
        pg.evaluate(K4_SETUP_JS, {"argos": "advisor", "mk": "confess", "f": dict({"tb": {"engine": 1}}, **f), "inv": inv})
        g.expect("idle")
        pg.evaluate("() => { goto('inside', 420, 450); render(); }")
        g.expect("idle")
    # 1. with Nikos (honest): the warm way
    night({"nRock": 1, "nFound": 1, "nTruth": 1, "prom": "honest", "nHelp": 1, "lure": "refuse"}, ["lantern", "oil"])
    lit_ic = pg.evaluate("() => ITEMS.lantern.ic")
    st0 = pg.evaluate("() => SND.pulse.state().stumbles")
    t = _said_after(g, "stairs")
    if "Εξοικονόμηση" not in t or "δύο τοις εκατό" not in t or "Σπίρτα δεν έχω" not in t:
        raise TestFailure(f"combine Σ3: ΑΡΓΟΣ's «Εξοικονόμηση», the phone at 2%, Nikos's lamp without fire ({t[-200:]!r})")
    if g.scene() != "Μέσα στον φάρο" or not pg.evaluate("() => S.f.lanDry2 === 1 && lanOut() && k4Dark() && !S.f.k4up"):
        raise TestFailure("combine Σ3: the lantern dies at the first step; still at the stair's foot")
    if pg.evaluate("() => ITEMS.lantern.ic") == lit_ic or pg.evaluate("() => SND.pulse.state().stumbles") <= st0:
        raise TestFailure("combine Σ3: the dry lantern drawn dry; the heart stumbles a count")
    if not pg.evaluate("() => !!RND.npcs().nikos && hsList().some(h => h.id === 'nikos')"):
        raise TestFailure("combine Σ3: Nikos by the dark stair")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.screenshot(path=str(SHOTS / "combine-stair-dark-1280.png"))
    t = _said_after(g, "stairs")
    if g.scene() != "Μέσα στον φάρο" or "τυφλά" not in t:
        raise TestFailure("combine Σ3: no climb in the dark")
    h = _stuck_hint(pg)
    if "Νίκο" not in h or "βαρέλι" not in h:
        raise TestFailure(f"combine Σ3: the plainer thought names Nikos's lamp and the drum ({h!r})")
    t = _said_after(g, "nikos", item="oil")
    if pg.evaluate("() => S.f.stairLit || !has('oil')") or "Φωτιά" not in t:
        raise TestFailure("combine Σ3: the tin on Nikos — his lamp wants fire, not paraffin")
    t = _said_after(g, "nikos")
    t += _said_after(g, "nikos")
    if "Στη βάση του φαναριού" not in t:
        raise TestFailure(f"combine Σ3: talked to twice, Aris remembers the matches ({t!r})")
    p0 = pg.evaluate("() => SND.pulse.state().log.length")
    t = _said_after(g, "nikos", item="lantern")
    codes = pg.evaluate("n => SND.pulse.state().log.slice(-6).map(x => x.code)", p0)
    if pg.evaluate("() => S.f.stairLit") != "nikos" or "Την ανάψαμε" not in t or "thin" not in codes:
        raise TestFailure(f"combine Σ3: the lantern on Nikos lights his storm lamp ({codes}, {t[-120:]!r})")
    if not pg.evaluate("() => lanOut() && has('oil')"):
        raise TestFailure("combine Σ3: Nikos's way leaves the lantern dry and the tin full")
    if "λάμπα θυέλλης" not in pg.inner_text("#dlg") + pg.evaluate("() => hsList().find(h => h.id === 'nikos').ex"):
        raise TestFailure("combine Σ3: Nikos's lamp lit by the stair")
    if g.shots_on:
        pg.screenshot(path=str(SHOTS / "combine-stair-nikos-1280.png"))
    _no_level("function stairDark()", "/* Kyra-Maria (harbour, cycle 1)", "the stair's light")
    t = _said_after(g, "stairs")
    if g.scene() != "Η λυχνία" or "Η λάμπα θυέλλης μπροστά" not in t or "Εκατόν δεκαέξι" not in t:
        raise TestFailure(f"combine Σ3: up the stair in the storm lamp's light, Nikos counting ({t[:160]!r})")
    print("  [combine] Σ3 with Nikos: the stair dark, the lantern dry at the first step (stumble), Nikos's lamp lit with Pantelis's matches, the climb")
    # 2. alone, the half tin (the satchel)
    night({"nRock": 1, "nFound": 1, "nTruth": 1, "prom": "harsh", "lure": "refuse", "oilCan": 1, "oiled": 1, "lanDry": 1}, ["lantern", "oil"])
    _said_after(g, "stairs")
    if pg.evaluate("() => RND.npcs().nikos || !k4Dark()"):
        raise TestFailure("combine Σ3: alone — dark, no Nikos by the stair")
    _bag_open(pg)
    if "πρώτο σκαλί" not in pg.evaluate("() => ITX.lantern.d()"):
        raise TestFailure("combine Σ3: the dry lantern's line names the stair")
    pg.click('#bagGrid [data-bi="lantern"]')
    pg.keyboard.press("u")
    for _ in range(10):
        if pg.evaluate("() => document.activeElement && document.activeElement.dataset.ct") == "i:oil":
            break
        pg.keyboard.press("ArrowRight")
    p0 = pg.evaluate("() => SND.pulse.state().log.length")
    pg.keyboard.press("Enter")
    pg.wait_for_selector("#bagSay.ok")
    say = pg.inner_text("#bagSay")
    if pg.evaluate("() => S.f.stairLit") != "tin" or pg.evaluate("() => has('oil') || lanOut()") or "ώρα ανάγκης" not in say:
        raise TestFailure(f"combine Σ3: the half tin into the lantern, the tin emptied ({say!r})")
    if "thin" not in pg.evaluate("() => SND.pulse.state().log.slice(-4).map(x => x.code)"):
        raise TestFailure("combine Σ3: the light again is two thin bars")
    _bag_close(pg)
    g.expect("idle")
    t = _said_after(g, "stairs")
    if g.scene() != "Η λυχνία" or "Το φανάρι μπροστά" not in t:
        raise TestFailure("combine Σ3: up the stair in the lantern's light")
    # 3. alone, no tin (used up / never taken): the drum at the stair's foot
    night({"lure": "refuse", "oilCan": 1, "oiled": 1, "lanDry": 1}, ["lantern"])
    t = _said_after(g, "stairs")
    if "Το βαρέλι του Στάθη. Εδώ δίπλα." not in t:
        raise TestFailure("combine Σ3: without the tin Aris names the drum")
    t = _said_after(g, "barrel")
    if pg.evaluate("() => S.f.stairLit") or "βρυσούλα" not in t:
        raise TestFailure("combine Σ3: the drum touched alone says where the lantern goes")
    t = _said_after(g, "barrel", item="lantern")
    if pg.evaluate("() => S.f.stairLit") != "drum" or pg.evaluate("() => lanOut()") or "Εκατόν δεκαέξι. Πάμε." not in t:
        raise TestFailure("combine Σ3: the lantern under the drum's tap")
    g.go("stairs", "Η λυχνία")
    # 4. old saves: past the climb, or no lantern — never stopped
    night({"lure": "refuse"}, [])
    g.go("stairs", "Η λυχνία")
    if pg.evaluate("() => S.f.lanDry2"):
        raise TestFailure("combine Σ3: without the lantern the stair is never dark")
    print("  [combine] Σ3 alone: the half tin by «Χρήση με…» (keyboard, thin bars, the tin emptied); no tin: the drum's tap; no lantern: never stopped")


def check_combine_proof(g):
    """Ζ9γ2, Σ4 (--only combine): «Δύο φορές 22:40». The photos + the logbook in the satchel (an item with a document, by «Χρήση με…»)
    → a folder document (one bar of ΑΝΘΡΩΠΙΝΟ); read close. The second source: the 08:00 board's photo with the logbook read. In the
    report (Κ.1) the proof for Stathis can be pinned (the sheet asks again, without «asleep»); the conscience asks «Κι ο Στάθης;» with
    one answer «Το έδειξα.» and a clean night stays clean; with a bribe neither appears."""
    pg = g.page
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    _k1_said(g)
    pg.evaluate("() => { busy = false; Object.assign(S.f, {log: 1, proof: 1, argosLog: 1}); give('photo'); bagSync(); }")
    _bag_open(pg)
    pg.click('#bagGrid [data-bi="photo"]')
    pg.click('#bagDet [data-ba="comb"]')
    p0 = pg.evaluate("() => SND.pulse.state().log.length")
    pg.click('#bagDet [data-ct="d:log"]')
    pg.wait_for_selector("#bagSay.ok")
    if not pg.evaluate("() => S.f.linkLog === 1 && S.docs.includes('twice')"):
        raise TestFailure("combine Σ4: photo + log → «Δύο φορές 22:40» in the folder")
    if "human" not in pg.evaluate("() => SND.pulse.state().log.slice(-4).map(x => x.code)"):
        raise TestFailure("combine Σ4: the document arrives with a bar of ΑΝΘΡΩΠΙΝΟ")
    pg.click("#bagTabD")
    pg.click('#bag [data-doc="twice"]')
    pg.click('#bagDet [data-ba="read"]')
    pg.wait_for_selector('#bagX [data-docv="twice"]')
    txt = pg.inner_text("#bagX")
    if txt.count("22:40") < 2 or "πονούσε" not in txt.lower() or "2%" not in txt:
        raise TestFailure(f"combine Σ4: the document shows both 22:40s ({txt[:200]!r})")
    if g.shots_on:
        SHOTS.mkdir(exist_ok=True)
        pg.screenshot(path=str(SHOTS / "combine-twice-1280.png"))
    _bag_close(pg)
    # the second source: the board's photo (green) with the logbook read — the document by itself, from the board
    r = pg.evaluate("""() => { const keep = [S.f.linkLog, S.docs.slice()]; delete S.f.linkLog; S.docs = S.docs.filter(k => k !== 'twice');
      const a = DOCS.twice.has(); S.f.green = 1; const b = DOCS.twice.has(); bagSync(); const src = DOCS.twice.read();
      return [a, b, S.docs.includes('twice'), src.includes('Αναφορά 08:00'), src.includes('Φύλακας ανενεργός')]; }""")
    if r != [False, True, True, True, True]:
        raise TestFailure(f"combine Σ4: the 08:00 board with the logbook is the second source ({r})")
    # the board first, the logbook after: the document arrives with its line, its message and a bar of ΑΝΘΡΩΠΙΝΟ
    pg.evaluate("() => { delete S.f.linkLog; delete S.f.log; S.docs = S.docs.filter(k => k !== 'twice' && k !== 'log'); S.f.green = 1; busy = false; logbook(); }")
    said, _ = _k1_said(g)
    pg.wait_for_timeout(200)
    r = pg.evaluate("() => [S.docs.includes('twice'), SND.pulse.state().log.slice(-3).map(x => x.code), document.body.innerText.includes('«Δύο φορές 22:40»')]")
    if not r[0] or "human" not in r[1] or not any("Φύλακας ανενεργός" in x for x in said) or not r[2]:
        raise TestFailure(f"combine Σ4: the logbook after the board brings «Δύο φορές 22:40» with its line, message and rhythm ({r}, {said[-2:]})")
    src = (ROOT / "js" / "puzzle.js").read_text(encoding="utf8")
    if "'en4','22:40','Φύλακας ανενεργός" not in src:
        raise TestFailure("combine Σ4: the board's «Ενέργεια» should carry the keeper's 22:40")
    # the report: pin the proof for Stathis; asked again without «asleep»; the truth; the conscience asks about him
    pg.evaluate("() => { busy = false; Object.assign(S.f, {lit: 1, argos: 'advisor', mk: 'free', k4end: 1}); delete S.f.bribe; CYC.go('5.Κ', {quiet: 1}); goto('harbor', 600, 456); render(); report(); }")
    said, _ = _k1_said(g)
    if not any("αφήνει μπροστά σου μια κόλλα" in x for x in said) or not pg.evaluate("() => S.f.repHere === 1"):
        raise TestFailure(f"combine Σ4: the harbour report opens with Maria's sheet ({said})")
    g.expect("opts")
    g.choose(OPT["repStathis"], expect=None)
    said, _ = _k1_said(g)
    j = " ".join(said)
    if "αφήνει μπροστά σου μια κόλλα" in j or "Ο λιμενάρχης τηλεφώνησε" in j or "Ένα μήνυμα από τον λιμενάρχη" in j or "Γράψε τώρα." not in j:
        raise TestFailure(f"combine Σ4 (harbour): after the pin only «Γράψε τώρα.», not the opening again ({said})")
    g.expect("opts")
    pg.evaluate("() => { $('#opts').innerHTML = ''; busy = false; dlReset(); delete S.f.repSt; delete S.f.k4end; delete S.f.repHere; goto('inside', 300, 450); render(); }")
    pg.evaluate("() => { busy = false; Object.assign(S.f, {lit: 1, argos: 'advisor', mk: 'free'}); delete S.f.bribe; report(); }")
    _k1_said(g)
    g.expect("opts")
    o = pg.locator("#opts .opt").all_inner_texts()
    if not any(x.startswith("Για τον Στάθη:") for x in o):
        raise TestFailure(f"combine Σ4: the report offers the proof for Stathis ({o})")
    g.choose(OPT["repStathis"], expect=None)
    said, _ = _k1_said(g)
    j = " ".join(said)
    if "Ένα μήνυμα από τον λιμενάρχη" in j or "αφήνει μπροστά σου μια κόλλα" in j:
        raise TestFailure(f"combine Σ4: after the pin the report's opening must not replay ({said})")
    g.expect("opts")
    o = pg.locator("#opts .opt").all_inner_texts()
    if any("Ανθρώπινο λάθος" in x or "Για τον Στάθη" in x for x in o) or not any("Όλη την αλήθεια" in x for x in o) or pg.evaluate("() => S.f.repSt") != 1:
        raise TestFailure(f"combine Σ4: after pinning, the sheet again — no «asleep», no second pin ({o})")
    if not any("Στάθης δεν κοιμόταν" in x for x in pg.evaluate("() => S.log")):
        raise TestFailure("combine Σ4: the choice is told on the card's decisions")
    pg.evaluate("() => { window.reckoning0 = reckoning; reckoning = () => {}; }")
    g.choose(OPT["repTruth"], expect=None)
    _k1_said(g)
    pg.evaluate("() => { reckoning = window.reckoning0; busy = false; $('#opts').innerHTML = ''; }")
    if pg.evaluate("() => wrongs().length") != 0:
        raise TestFailure(f"combine Σ4: this night should have nothing to answer for ({pg.evaluate('() => wrongs().map(w => w.q)')})")
    pg.evaluate("() => reckoning()")
    _k1_said(g)
    g.expect("opts")
    if "Κι ο Στάθης;" not in g.dlg_text() or pg.locator("#opts .opt").all_inner_texts() != ["«Το έδειξα.»"]:
        raise TestFailure(f"combine Σ4: the conscience asks about Stathis, one answer ({g.dlg_text()!r})")
    g.choose(OPT["shown"], expect=None)
    g.expect("ov:end")
    if pg.evaluate("() => S.f.verdict") != "clean":
        raise TestFailure(f"combine Σ4: a clean night stays clean ({pg.evaluate('() => S.f.verdict')})")
    # with a bribe: no pin, no question
    pg.evaluate("() => { $('#end').classList.remove('show'); busy = false; dlReset(); delete S.f.repSt; delete S.f.verdict; delete S.f.rep; S.f.bribe = 1; $('#opts').innerHTML = ''; report(); }")
    _k1_said(g)
    g.expect("opts")
    o = pg.locator("#opts .opt").all_inner_texts()
    if any("Για τον Στάθη" in x for x in o):
        raise TestFailure(f"combine Σ4: with a bribe the proof is not offered ({o})")
    r = pg.evaluate("() => { $('#opts').innerHTML = ''; busy = false; dlReset(); let asked = null; const a0 = ask; ask = (w, t) => { asked = t; }; S.f.repSt = 1; S.f.rep = 'a'; try { reckoning(); } finally { ask = a0; } return asked; }")
    if r and "Στάθης" in r:
        raise TestFailure(f"combine Σ4: with a bribe the conscience does not ask about Stathis ({r!r})")
    print("  [combine] Σ4: photo + log → «Δύο φορές 22:40» (ΑΝΘΡΩΠΙΝΟ), the board as the second source, the report's pin for Stathis, «Το έδειξα.» (clean stays clean); none with a bribe")


def run_combine(browser, base_url, page_path, label):
    errs, secs = [], 0
    for name, fn, ctx in (("combine", check_combine, None), ("combine-pliers", check_combine_pliers, None), ("combine-stair", check_combine_stair, None),
                          ("combine-proof", check_combine_proof, None), ("combine-touch", check_combine_touch, TOUCH_CTX)):
        r = _run_simple(browser, base_url, page_path, label, name, fn, ctx_opts=ctx)
        errs += r["errors"]
        secs += r["secs"]
        if not r["ok"]:
            r["errors"] = errs
            return r
    r["errors"] = errs
    r["path"] = "combine"
    r["secs"] = round(secs, 1)
    return r

# --- Ζ9β2: the portraits' expression table (js/portrait.js PEX) against the lines as they are now -------------------------
# A static check (no browser): every PEX key must be the first match of at least one line of its speaker. A key that matches
# nothing (the line was rewritten) or that never wins (a shorter key before it) is dead — the face it was meant for falls to
# the keyword heuristic. Lines are the string literals of `[A|M|N|L|MK, …]` and `ask(A|M|N|L|MK, …)` in the story files.
PEX_SPK = {"A": "aris", "M": "maria", "N": "nikos", "L": "lef", "MK": "mark", "DN": "danai", "VL": "vla", "EL": "ele"}   # Ζ9δ1: Danae, Vlachou; Ζ9δ2: Eleni
PEX_FILES = ["story.js", "cycle.js", "tension.js", "puzzle.js", "bag.js", "closeup.js", "engine.js", "art.js"]
_JS_LIT = r"'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`|\"((?:[^\"\\]|\\.)*)\""


def pex_lines():
    src = "".join((ROOT / "js" / f).read_text(encoding="utf-8") for f in PEX_FILES)

    def arg(i):   # the source of one call/array argument starting at i (up to the next top-level , ] or ))
        q, d, j = None, 0, i
        while j < len(src):
            c = src[j]
            if q:
                if c == "\\":
                    j += 2
                    continue
                if c == q:
                    q = None
            elif c in "'`\"":
                q = c
            elif c in "([{":
                d += 1
            elif c in ")]}":
                if d == 0:
                    break
                d -= 1
            elif c == "," and d == 0:
                break
            j += 1
        return src[i:j]
    lines = {k: [] for k in PEX_SPK.values()}
    for m in re.finditer(r"(?:\[|\bask\()\s*(A|M|N|L|MK|DN|VL|EL)\s*,", src):
        for a, b, c in re.findall(_JS_LIT, arg(m.end())):
            lines[PEX_SPK[m.group(1)]].append(a or b or c)
    return lines


def pex_table():
    pt = (ROOT / "js" / "portrait.js").read_text(encoding="utf-8")
    body = re.search(r"const PEX=\{(.*?)\n \};", pt, re.S).group(1)
    return {k: re.findall(r"\['((?:[^'\\]|\\.)*)','(\w+)'\]", arr + "]") for k, arr in re.findall(r"(\w+):\[(.*?)\]\](?:,|\s*$)", body, re.S)}


# --- Ζ9δ1: women with faces — Danae and the harbour master (and ΑΡΓΟΣ in her voice) -----------------------------------------
def _w_said(g, limit=80):
    """click through the lines on screen, returning (speaker, text, portrait key, expression) for each and the state that ends them"""
    out = []
    for _ in range(limit):
        st = g.state()
        if st == "opts" and _why_answer(g):   # Ζ9ε2: the doctor's question on the café's telephone (love2 checks it waits)
            continue
        if st != "more":
            return out, st
        r = g.page.evaluate("() => [$('#who').textContent, $('#txt').textContent, $('#pt').dataset.who || '', $('#pt').dataset.x || '']")
        if not out or out[-1][1] != r[1]:
            out.append(tuple(r))
        g.page.click("#dlg", position={"x": 6, "y": 6})
    raise TestFailure(f"women: the dialogue never ended ({out[-3:]})")


def check_women(g):
    pg = g.page
    g.path = "women"

    def need(lines, *words):
        j = " ".join(x[1] for x in lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"women: missing {miss} in {[x[1] for x in lines[-6:]]}")

    def face(lines, who, key):
        got = {x[2] for x in lines if x[0] == who}
        if got != {key}:
            raise TestFailure(f"women: «{who}» should show the portrait {key!r} (got {got})")

    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => SND.state().ctx === 'running'", timeout=5000)
    _k1_said(g)
    pg.evaluate(AUDIO_SPY_JS)
    # 1. the portraits: both women in every expression, each drawing different; ΑΡΓΟΣ in her voice is a phone, never her face
    r = pg.evaluate("""() => { const o = {}; for (const [w, k] of [['Δανάη', 'danai'], ['Βλάχου', 'vla']]) { o[k] = {};
      for (const x of ['neutral', 'fear', 'grief', 'hard', 'relief', 'anger']) { ptShow(w, 'Δοκιμή.', x); const e = $('#pt');
        o[k][x] = {who: e.dataset.who, x: e.dataset.x, svg: e.querySelectorAll('svg path').length, h: e.innerHTML.replace(/pt\\d+b?/g, '')}; } }
      ptShow('Βλάχου', 'Δοκιμή.', 'fake'); o.fake = $('#pt').dataset.who; ptHide(); return o; }""")
    for k in ("danai", "vla"):
        if any(v["who"] != k or v["x"] != x or v["svg"] < 12 for x, v in r[k].items()) or len({v["h"] for v in r[k].values()}) != 6:
            raise TestFailure(f"women: the portraits of {k} ({ {x: (v['who'], v['x'], v['svg']) for x, v in r[k].items()} })")
    if r["danai"]["neutral"]["h"] == r["vla"]["neutral"]["h"] or r["fake"] != "marcos":
        raise TestFailure(f"women: two different faces; the fake voice is a phone ({r['fake']})")
    # 2. Κ1.Α — the real harbour master on the café's telephone; the call runs by itself (no click) and Aris walks while it does
    pg.evaluate("""() => { window.__FAROS_BREATH = 1e6; Object.assign(S.f, {maria: 1, coffee: 'later', unlocked: 1, log: 1, box: 1, lantern: 1, cave: 1,
      metN: 1, n1: 'know', bagTaken: 1, bagLeft: 1, fuseIn: 1, power: 1, k1lit: 1, k1wave: 1, sawN: 1, cafeCall: 1, cafeIn: 1}); S.f.beam = 1; S.t = 160;
      CYC.go('1.Α', {quiet: 1}); busy = false; goto('cafe', 360, 470); render(); idle(); cafeIn(); }""")
    t0 = pg.inner_text("#txt")
    hold = pg.evaluate("() => { const h = window.__FAROS_HOLD; window.__FAROS_HOLD = false; return h; }")   # the harness holds lines for clicks
    pg.wait_for_function("(t) => $('#txt').textContent !== t", arg=t0, timeout=12000)   # Ζ1: no «press to continue»
    pg.evaluate("(h) => { window.__FAROS_HOLD = h; }", hold)
    x0 = pg.evaluate("() => hx")
    pg.evaluate("() => walkTo(200, 470)")
    pg.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)
    if abs(pg.evaluate("() => hx") - x0) < 40 or g.state() not in ("more", "idle"):
        raise TestFailure("women: Aris is held by the call (he must walk while it runs)")
    k1, end = _w_said(g)
    need(k1, "Λοιπόν. Άρη. Ο φάρος;", "Ώρες, Άρη.", "Τρία χρόνια το νησί σου", "Χωρίς χαρτί.")
    face(k1, "Βλάχου", "vla")
    if any("παιδί μου" in x[1] for x in k1 if x[0] == "Βλάχου") or not pg.evaluate("() => S.f.vla === 1 && S.notes.some(n => n.includes('Βλάχου'))"):
        raise TestFailure("women: the real Βλάχου never says «παιδί μου»; S.f.vla and her note")
    # 3. Κ2.Σ4 — the voicemail: «Βλάχου» is ΑΡΓΟΣ: a phone for a face, her voice (mimicW) sliding to metal, the giveaway line in his
    #    tempo and timbre (tellW, kEnd 1, faster) — the voice bus never ducked; Aris reads the tells (he heard the real one)
    pg.evaluate(TNS_SETUP_JS, ["tower", 300, 446, 172, {"unlocked": 1, "log": 1, "argosLog": 1, "k1out": 1, "tb": {"voice": 1}}, "2.Σ", 170])
    g.expect("idle")
    pg.evaluate("() => { window.__vl = []; const o = SND.argos.line; SND.argos.line = function (w, t, c, e) { const r = o.apply(this, arguments); const v = SND.argos.state();"
                " window.__vl.push({w, c: c || '', e: e || '', mode: v.mode, k: v.cur ? v.cur.kEnd : null, rate: v.cur ? v.cur.syl / Math.max(.01, v.cur.tEnd - v.cur.t0) : 0}); return r; }; }")
    pg.evaluate("() => { delete S.f.tb.voice; idle(); }")
    fk, end = _w_said(g)
    vl = pg.evaluate("() => window.__vl.filter(x => x.e === 'fake')")
    need(fk, "Άρη, παιδί μου.", "Συμβάντα: μηδέν.", "Ούτε ένα «λοιπόν».", "Δεν τις μοιράζει.")
    face(fk, "Βλάχου", "marcos")
    modes = [x["mode"] for x in vl]
    tell = [x for x in vl if x["c"] == "tell"]
    warm = [x for x in vl if x["c"] != "tell"]
    if modes != ["mimicW", "tellW", "mimicW"] or tell[0]["k"] != 1 or not all(0 < x["k"] < 1 for x in warm) or not tell[0]["rate"] > max(x["rate"] for x in warm) * 1.2:
        raise TestFailure(f"women: the fake voice — warm, then his tempo and timbre at the giveaway ({vl})")
    if any(abs(v) > .05 for v in _snd(pg)["duckDb"].values()):
        raise TestFailure(f"women: a bus level moved under the fake voice ({_snd(pg)['duckDb']})")
    if pg.evaluate("() => S.f.vlaTell") != 1:
        raise TestFailure("women: S.f.vlaTell — Aris heard the real one and read the tells")
    pg.evaluate("() => { delete S.f.vla; delete S.f.vlaTell; delete S.f.tb.voice; idle(); }")
    fk2, _ = _w_said(g)
    need(fk2, "Η Βλάχου; «Παιδί μου»; Εμένα;")
    if pg.evaluate("() => !!S.f.vlaTell"):
        raise TestFailure("women: without the real call Aris only half reads it (no vlaTell)")
    pg.evaluate("() => { S.f.vla = 1; }")
    # 4. Κ2.Α — Danae on the café's telephone, her own voice and face; her question waits (no timer); walked away from, it goes;
    #    Lefteris asks it for her on the next touch (↺)
    pg.evaluate("""() => { Object.assign(S.f, {argosLog: 1, creator: 1, racks: 1, walls: 1, k2call: 1, k2callA: 1, refused: 1, k2found: 1, argos: 'advisor',
      k2lit: 1, lefIn: 1, lefC: 0, k2callC: 1}); delete S.f.danai; delete S.f.danaiP; window.__FAROS_BREATH = 1e6; CYC.go('2.Α', {quiet: 1}); busy = false;
      goto('cafe', 360, 470); render(); idle(); k2Arrive(); }""")
    dn, end = _w_said(g)
    need(dn, "Δανάη; Ο μπαμπάς.", "Ψέματα λες.", "Ήρθε ο φάρος;", "Εσύ τον άναψες;")
    face(dn, "Δανάη", "danai")
    if [x[3] for x in dn if x[1].startswith("Ψέματα λες")] != ["hard"]:
        raise TestFailure(f"women: Danae catching the lie looks hard ({[x for x in dn if x[0] == 'Δανάη']})")
    if end != "opts" or "Θα μείνει αναμμένος" not in g.dlg_text() or pg.evaluate("() => $('#pt').dataset.who") != "danai":
        raise TestFailure(f"women: Danae's question waits for Aris ({end}, {g.dlg_text()!r})")
    g.shoot("women-danai")
    pg.set_viewport_size({"width": 390, "height": 844})
    pg.wait_for_timeout(400)
    ph = pg.evaluate("() => { const b = $('#pt').getBoundingClientRect(); return {w: b.width, r: b.right, sw: document.documentElement.scrollWidth, opts: [...document.querySelectorAll('#opts .opt')].map(o => o.getBoundingClientRect().height)}; }")
    if ph["w"] < 30 or ph["r"] > 390 or ph["sw"] > 390 or min(ph["opts"]) < 40:
        raise TestFailure(f"women: Danae's question at 390 px (portrait, no overflow, ≥ 40 px choices) ({ph})")
    pg.screenshot(path=str(SHOTS / "women-danai-390.png"))
    pg.set_viewport_size({"width": 1280, "height": 800})
    pg.wait_for_timeout(1500)
    if g.state() != "opts" or pg.evaluate("() => S.f.danaiP"):
        raise TestFailure("women: the question must not answer itself (no timer)")
    pg.locator('#hs [data-h="stove"]').click()   # Ζ1: a touch elsewhere — the question vanishes, unanswered
    pg.wait_for_function("() => !DLC || DLC.key !== 'cafe:lef'", timeout=STEP_TIMEOUT)
    _k1_said(g)
    g.expect("idle")
    if pg.evaluate("() => S.f.danaiP || S.f.danai"):
        raise TestFailure("women: walking away answered Danae's question")
    g.hit("lef", expect=None)
    r2, end = _w_said(g)
    if end != "opts" or pg.evaluate("() => $('#who').textContent") != "Λευτέρης" or "Η μικρή ρώτησε κάτι" not in g.dlg_text():
        raise TestFailure(f"women: ↺ — Lefteris asks it for her ({end}, {g.dlg_text()!r})")
    g.choose("«Ως το πρωί. Σ' το υπόσχομαι.»", expect=None)
    r3, _ = _w_said(g)
    need(r3, "Θα της το πω.")
    if any("παίρνει πίσω το ακουστικό" in x[1] for x in r3) or pg.evaluate("() => [S.f.danaiP, S.f.danai].join()") != "prom,1":
        raise TestFailure(f"women: after ↺ — no receiver handed back, the promise kept ({[x[1] for x in r3]})")
    # 5. the dawn — Danae again on Lefteris's phone, holding up the promise to the night; not after the late night
    pg.evaluate(DAWN_JS, {"sc": "harbor", "f": {"danai": 1, "danaiP": "prom"}})
    pg.evaluate("() => dawnTalk()")
    dw, _ = _w_said(g)
    need(dw, "Μου το 'χες πει. Ως το πρωί.", "πηδάει χτύπους")
    face(dw, "Δανάη", "danai")
    if pg.evaluate("() => S.f.danaiD") != 1:
        raise TestFailure("women: S.f.danaiD at the dawn")
    pg.evaluate(DAWN_JS, {"sc": "harbor", "f": {"danai": 1, "danaiP": "try", "late": 1, "danaiD": 0}})
    pg.evaluate("() => dawnTalk()")
    dl, _ = _w_said(g)
    if any(x[0] == "Δανάη" for x in dl):
        raise TestFailure("women: no child's voice after the late night")
    # 6. the report — the real Βλάχου calls first: she was asleep, never «παιδί μου» (S.f.vlaOut); «Κι ας πέσει η πλακέτα»; then the sheet
    pg.evaluate("() => { busy = false; dlReset(); Object.assign(S.f, {lit: 1, argos: 'advisor', mk: 'free', k4end: 1, tb: {voice: 1}}); delete S.f.late; delete S.f.vlaDawn; delete S.f.vlaOut; delete S.f.repAsked; delete S.f.bribe; CYC.go('5.Κ', {quiet: 1}); goto('harbor', 600, 456); render(); report(); }")
    rp, end = _w_said(g)
    need(rp, "ΛΙΜΕΝΑΡΧΕΙΟ ΣΥΡΟΥ", "Στις δύο και κάτι κοιμόμουν", "«παιδί μου» δεν λέω", "Κι ας πέσει η πλακέτα.", "αφήνει μπροστά σου μια κόλλα")
    face(rp, "Βλάχου", "vla")
    if end != "opts" or pg.evaluate("() => [S.f.vlaDawn, S.f.vlaOut].join()") != "1,1" or "Η Βλάχου πήρε" in " ".join(x[1] for x in rp):
        raise TestFailure(f"women: the report after her call ({end}, {pg.evaluate('() => [S.f.vlaDawn, S.f.vlaOut]')})")
    g.shoot("women-report")
    # the console's confession names her: «Χ. ΒΛΑΧΟΥ, ΛΙΜΕΝΑΡΧΗΣ ΣΥΡΟΥ — ΣΥΝΘΕΤΙΚΗ»
    src = (ROOT / "js" / "story.js").read_text(encoding="utf8")
    if "ΦΩΝΗ: Χ. ΒΛΑΧΟΥ, ΛΙΜΕΝΑΡΧΗΣ ΣΥΡΟΥ — ΣΥΝΘΕΤΙΚΗ" not in src or "διοικητ" in src:
        raise TestFailure("women: the screen's list of synthetic voices names Βλάχου (no «διοικητής» left)")
    print(f"  [women] portraits ×6 each (+ the fake as a phone); Κ1.Α the real call ({len(k1)} lines, walks free); Κ2.Σ4 the fake {modes}"
          f" rate {round(warm[0]['rate'], 1)}→{round(tell[0]['rate'], 1)} syll/s, same level; Κ2.Α Danae asks, waits, ↺ by Lefteris; dawn; report: «not me»")


def run_women(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "women", check_women)
    finally:
        b2.close()


# --- Ζ9δ2: the island's doctor, Ελένη — her face, her role, her lines; the women's silhouettes in the scenes -----------------------
def check_eleni(g):
    """Ελένη's portrait (6 expressions, her own face); Π1 — her lines from the boat, the boat by the quay then out on the water, gone
    with the prologue (P1BOAT 1 → 2 → 0, a sprite behind Aris); Κ2.Α — she gives the news on the café's telephone, then the page of her
    notebook that ΑΡΓΟΣ asked her to «correct»: a walk away in the middle makes the talk vanish (no page yet) and Lefteris's next touch
    brings it back from where it stopped (S.f.eleRec, the folder's «Η σελίδα της Ελένης»); after a hung-up call (↺) the page comes anyway;
    the page beside the machine's photo (S.f.linkEle); the dawn — her lines, the page handed over if it was never had, her figure and bag
    on the coastguard's deck until she goes down to room Β′, her line at the vitals board; Danae's photo by the café's telephone; the
    report — her page rides along with the proof, never a proof by itself. Shots eleni-*.png (390x844 and 1280x800). Run alone: --only eleni"""
    pg = g.page
    g.path = "eleni"

    def need(lines, *words):
        j = " ".join(x[1] for x in lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"eleni: missing {miss} in {[x[1] for x in lines[-6:]]}")

    def face(lines, key="ele"):
        got = {x[2] for x in lines if x[0] == "Ελένη"}
        if got != {key}:
            raise TestFailure(f"eleni: «Ελένη» should show the portrait {key!r} (got {got})")

    # 1. the portrait: every expression drawn, her own face (not Βλάχου's, not Danae's)
    r = pg.evaluate("""() => { const o = {}; for (const x of ['neutral', 'fear', 'grief', 'hard', 'relief', 'anger']) { ptShow('Ελένη', 'Δοκιμή.', x); const e = $('#pt');
        o[x] = {who: e.dataset.who, x: e.dataset.x, svg: e.querySelectorAll('svg path').length, h: e.innerHTML.replace(/pt\\d+b?/g, '')}; }
      const other = {}; for (const w of ['Βλάχου', 'Δανάη']) { ptShow(w, 'Δοκιμή.', 'neutral'); other[w] = $('#pt').innerHTML.replace(/pt\\d+b?/g, ''); }
      ptHide(); return {o, other}; }""")
    if any(v["who"] != "ele" or v["x"] != x or v["svg"] < 12 for x, v in r["o"].items()) or len({v["h"] for v in r["o"].values()}) != 6 \
            or r["o"]["neutral"]["h"] in r["other"].values():
        raise TestFailure(f"eleni: the portrait ({ {x: (v['who'], v['x'], v['svg']) for x, v in r['o'].items()} })")
    # 2. Π1 — her boat by the quay (a sprite behind Aris), her lines; the boat out on the water while the engine thins; gone after
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => RND.ready() && P1BOAT === 1", timeout=STEP_TIMEOUT)
    o = pg.evaluate("() => { const ord = RND.order(hy); return {ord, i: ord.indexOf('eleBoat'), h: ord.indexOf('hero')}; }")
    if o["i"] < 0 or (o["h"] >= 0 and o["i"] > o["h"]):
        raise TestFailure(f"eleni: Π1 — the doctor's boat by the quay, behind Aris ({o})")
    pg.wait_for_timeout(500)
    g.shoot("eleni-p1")
    p1, boats = [], []
    for _ in range(60):
        if g.state() != "more":
            break
        rr = pg.evaluate("() => [$('#who').textContent, $('#txt').textContent, $('#pt').dataset.who || '', $('#pt').dataset.x || '', P1BOAT]")
        if not p1 or p1[-1][1] != rr[1]:
            p1.append(tuple(rr[:4]))
            boats.append(rr[4])
        pg.click("#dlg", position={"x": 6, "y": 6})
    need(p1, "Πήδα. Τώρα, με το κύμα.", "«Γιατρέ» με λένε όσοι πονάνε.", "Το τετράδιο όχι.", "Η βάρκα της γιατρού γυρίζει στη Σύρο", "Ενενήντα λεπτά. …Εντάξει.")
    face(p1)
    far = [b for (x, b) in zip(p1, boats) if "Η βάρκα της γιατρού" in x[1]]
    if boats[0] != 1 or far != [2] or pg.evaluate("() => P1BOAT") != 0 or "eleBoat" in pg.evaluate("() => RND.order(hy)"):
        raise TestFailure(f"eleni: Π1 — the boat near, then far, then gone ({boats}, now {pg.evaluate('() => P1BOAT')})")
    g.expect("idle")
    # 3. Κ2.Α — the doctor gives the news, Danae asks (answered), then the page: a walk away in the middle, Lefteris brings it back
    pg.evaluate("""() => { Object.assign(S.f, {maria: 1, coffee: 'later', unlocked: 1, log: 1, box: 1, lantern: 1, cave: 1, metN: 1, n1: 'know', bagTaken: 1, bagLeft: 1,
      fuseIn: 1, power: 1, k1lit: 1, k1wave: 1, sawN: 1, cafeCall: 1, cafeIn: 1, cafe: 1, k1cup: 1, stay: 'yes', vla: 1, vlaK1: 1, k1out: 1, argosLog: 1, creator: 1, racks: 1, walls: 1,
      k2call: 1, k2callA: 1, refused: 1, k2found: 1, argos: 'advisor', k2lit: 1, lefIn: 1, lefC: 0, k2callC: 1, beam: 1}); S.t = 182; window.__FAROS_BREATH = 1e6;
      CYC.go('2.Α', {quiet: 1}); busy = false; goto('cafe', 360, 470); render(); idle(); k2Arrive(); }""")
    k2, end = _w_said(g)
    need(k2, "Ελένη! Ναι, εδώ είναι.", "Μην τρομάζεις. Καλά είναι.", "Ενενήντα σφυγμοί", "το κρατάει για μικρόφωνο.", "Δανάη; Ο μπαμπάς.", "Ψέματα λες.")
    face(k2)
    if end != "opts" or "Θα μείνει αναμμένος" not in g.dlg_text():
        raise TestFailure(f"eleni: Κ2.Α — Danae's question after the doctor's news ({end})")
    g.shoot("eleni-k2-news")
    g.choose("«Θα κάνω ό,τι μπορώ.»", expect=None)
    k2b = []
    for _ in range(40):   # up to her first line to Aris — then he walks off
        if g.state() != "more":
            raise TestFailure(f"eleni: Κ2.Α — the doctor never asked for Aris ({[x[1] for x in k2b[-4:]]})")
        rr = pg.evaluate("() => [$('#who').textContent, $('#txt').textContent, $('#pt').dataset.who || '', $('#pt').dataset.x || '']")
        if not k2b or k2b[-1][1] != rr[1]:
            k2b.append(tuple(rr))
        if rr[1].startswith("Μόλις έδεσα στη Σύρο"):
            break
        pg.click("#dlg", position={"x": 6, "y": 6})
    face(k2b)
    g.shoot("eleni-k2-page")
    pg.locator('#hs [data-h="stove"]').click()   # Ζ1: a touch elsewhere — the talk vanishes at once; the page is not his yet
    pg.wait_for_function("() => !DLC || DLC.key !== 'cafe:lef'", timeout=STEP_TIMEOUT)
    _k1_said(g)
    g.expect("idle")
    if pg.evaluate("() => !!(S.f.eleRec || S.f.danai)"):
        raise TestFailure("eleni: Κ2.Α — walking away mid-call must not hand over the page (nor end the call)")
    g.hit("lef", expect=None)
    k2c, end = _w_said(g)
    need(k2c, "Η γιατρός. Είναι ακόμα στη γραμμή.", "Ήθελε να «διορθώσω» την εισαγωγή του Στάθη.", "Ότι γράφω με στυλό.", "Σου στέλνω τη σελίδα.")
    if not k2c[0][1].startswith("Η γιατρός. Είναι ακόμα στη γραμμή"):
        raise TestFailure(f"eleni: ↩ — Lefteris says she is still on the line ({k2c[:2]})")
    face(k2c)
    st = pg.evaluate("() => ({rec: S.f.eleRec, danai: S.f.danai, doc: S.docs.includes('ele'), note: S.notes.some(n => n.includes('Ελένης') && n.includes('39,8'))})")
    if end != "idle" or st != {"rec": 1, "danai": 1, "doc": True, "note": True}:
        raise TestFailure(f"eleni: Κ2.Α — the page after coming back ({end}, {st})")
    # the page in the folder, read at 390 and 1280; beside the machine's photo — two ledgers of the same night
    pg.evaluate("() => { bagOpen('docs'); closeUp('d:ele'); }")
    pg.wait_for_timeout(300)
    if "Δεν είναι μέθη" not in pg.inner_text(".bx-doc") or "συμβάντα: 0" not in pg.inner_text(".bx-doc"):
        raise TestFailure("eleni: the page's text in the folder")
    g.shoot("eleni-page")
    pg.evaluate("() => { closeUpOff(); bagClose(); }")
    c = pg.evaluate("() => { S.inv.includes('photo') || S.inv.push('photo'); const r = combine('d:ele', 'i:photo'); return {ok: r.ok, t: [].concat(r.t).join(' '), f: S.f.linkEle}; }")
    if not c["ok"] or "Ταξινόμηση: κύμα" not in c["t"] or c["f"] != 1:
        raise TestFailure(f"eleni: the page beside the photo ({c})")
    # the hung-up call (↺ by Lefteris): the page has come to his phone anyway
    pg.evaluate("() => { delete S.f.eleRec; S.docs = S.docs.filter(d => d !== 'ele'); S.f.danaiEnd = 1; S.f.danaiCut = 1; delete S.f.danai; busy = false; idle(); danaiEnd(); }")
    cut, end = _w_said(g)
    need(cut, "Κι η γιατρός σού έστειλε κάτι.", "«Αυτό δεν σβήνεται. — Ε.»")
    if any(x[0] == "Ελένη" for x in cut) or pg.evaluate("() => [S.f.eleRec, S.f.danai].join()") != "1,1":
        raise TestFailure("eleni: after ↺ — no voice on a hung-up line, the page all the same")
    # 4. Danae's photo by the café's telephone, the village's jar
    g.hit("danaiPh", expect=None)
    ph, _ = _w_said(g)
    need(ph, "Η Δανάη, στον τοίχο", "«Ό,τι μπορώ». Το κατάλαβε αμέσως.")
    g.shoot("eleni-cafe")
    # 5. the dawn — her figure and her bag on the coastguard's deck; her lines; the page handed over if he never had it
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 340, "f": {"danai": 1, "danaiP": "try", "eleRec": 0, "eleGive": 0, "eleD": 0, "mk": "free"}})
    deck = pg.evaluate("() => { S.t = 340; render(); const d = HB.dawnDeck(); return {d: d.length, in: HB.dawnBoats().includes(d), t: S.t}; }")
    if not deck["d"] or not deck["in"]:
        raise TestFailure(f"eleni: the doctor on the coastguard's deck at 05:40 ({deck})")
    pg.evaluate("() => dawnTalk()")
    dw, end = _w_said(g)
    if end != "opts" or not _sleep_asked(g) or pg.evaluate("() => $('#pt').dataset.who") != "ele":
        raise TestFailure(f"eleni: the dawn — her question waits for Aris ({end}, {g.dlg_text()!r})")   # Ζ10 (μη-φραγμός 1)
    _sleep_answer(g)
    dw2, _ = _w_said(g)
    dw += dw2
    need(dw, "Η Ελένη.", "Ψέματα. Αλλά ωραίο.", "Η μικρή μέτραγε τον φάρο", "Και πάρε αυτό. Τη σελίδα.")
    face(dw)
    if pg.evaluate("() => [S.f.eleRec, S.f.eleD].join()") != "1,1":
        raise TestFailure("eleni: the dawn hands over the page (S.f.eleRec) and marks her lines (S.f.eleD)")
    g.shoot("eleni-dawn")
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 340, "f": {"late": 1, "eleRec": 1, "eleGive": 0, "eleSl": 0, "eleAsk": 0}})
    pg.evaluate("() => dawnTalk()")
    dl, _ = _w_said(g)
    _sleep_answer(g, "«Δεν θυμάμαι.»")
    dl2, _ = _w_said(g)
    dl += dl2
    need(dl, "Αυτό τουλάχιστον είναι αλήθεια.")
    need(dl, "Θα μείνω εδώ, στο λιμάνι.")
    if any("Και πάρε αυτό" in x[1] for x in dl):
        raise TestFailure("eleni: the page is given once")
    # 6. room Β′ — her line at the vitals board; then she is no longer on the deck
    pg.evaluate("() => { busy = false; dlReset(); Object.assign(S.f, {mk: 'free', argos: 'advisor'}); delete S.f.late; delete S.f.cellSeen; delete S.f.cellGo; CYC.go('4.Τ', {quiet: 1}); idle(); cellFree(); }")
    cl, _ = _w_said(g)
    need(cl, "Τον μετρούσε.", "«Εντός ορίων». Μέτρημα δεν είναι φροντίδα")
    face(cl)
    if pg.evaluate("() => HB.dawnDeck()"):
        raise TestFailure("eleni: once she has gone down to room Β′ she is not on the deck")
    # 7. the report — her page rides along with the proof; without a proof it proves only THAT (no new way to option c)
    pg.evaluate("() => { busy = false; dlReset(); Object.assign(S.f, {lit: 1, argos: 'advisor', mk: 'free', k4end: 1, eleRec: 1, proof: 1, vlaDawn: 1}); delete S.f.repAsked; delete S.f.bribe; delete S.f.rep; CYC.go('5.Κ', {quiet: 1}); goto('harbor', 600, 456); render(); report(); }")
    _, end = _w_said(g)
    opts = pg.locator("#opts .opt").all_inner_texts()
    if end != "opts" or not any("τη σελίδα της Ελένης" in t for t in opts):
        raise TestFailure(f"eleni: the report — her page attached to the truth ({opts})")
    pg.evaluate("() => { busy = false; dlReset(); Object.assign(S.f, {argosLog: 1}); delete S.f.proof; delete S.f.mConf; delete S.f.green; delete S.f.repAsked; report(); }")
    rp, end = _w_said(g)
    opts = pg.locator("#opts .opt").all_inner_texts()
    need(rp, "Έχεις μόνο τη σελίδα της Ελένης.")
    if end != "opts" or any("Όλη την αλήθεια" in t for t in opts):
        raise TestFailure(f"eleni: her page alone is not a proof ({opts})")
    print(f"  [eleni] portrait ×6; Π1 {len([x for x in p1 if x[0] == 'Ελένη'])} lines, boat {boats[0]}→2→0; Κ2.Α news + page, walked away mid-call and "
          f"brought back by Lefteris; ↺ page anyway; photo pair; café photo; dawn deck + lines + page; room Β′; report attachment only")


def run_eleni(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "eleni", check_eleni)


# --- Ζ10: the final emotion QA — the Reviewer's non-blockers of Ζ9δ2 that touch the feeling (--only z10) -------------------------
def check_z10(g):
    """Ζ10 (Κριτής Ζ9δ2, non-blockers 1–4): (1) Ελένη's «Πότε κοιμήθηκες τελευταία φορά;» at the dawn is a real question — it waits
    for the player (two answers in his voice, no answer given for him, no timer, the subtitle and the clock of the dawn stand), a walk
    away makes it vanish unanswered and Maria's next touch brings it back (↺ in her words); after a load it is asked again too;
    (2) Π1 — the doctor's boat drifts away (its x grows, it gets smaller) by the quay and out on the water, at 1280 and at 390;
    (3) her figure on the coastguard's deck at dawn has a rim of light and the outline of her bag; (4) Danae's photo in the café opens
    a close-up (danaiArt), a tap on the photo hurries the line and keeps it, a tap outside closes it and the talk with it, the next
    touch opens it again and picks the talk up; it closes with its lines. Shots z10-*.png. Run alone: --only z10"""
    pg = g.page
    g.path = "z10"
    g.auto_sleep = False

    def ground(x, y):
        p = pg.evaluate(FREE_GROUND_JS, [x, y])
        cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, p)
        pg.mouse.click(cx, cy)
        pg.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)

    def drift_over(ms):
        a = pg.evaluate("() => RND.drift('eleBoat')")
        pg.wait_for_timeout(ms)
        b = pg.evaluate("() => RND.drift('eleBoat')")
        if not a or not b or b["t"] <= a["t"]:
            raise TestFailure(f"z10: the doctor's boat is not drawn as a drifting sprite ({a}, {b})")
        return a, b

    # 2. Π1 — the boat leaves: by the quay it eases off (x grows, a little smaller), then out on the water towards Syros
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => RND.ready() && P1BOAT === 1 && RND.drift('eleBoat')", timeout=STEP_TIMEOUT)
    a, b = drift_over(3000)
    if not b["x"] - a["x"] > 1.2 or not b["k"] < a["k"]:
        raise TestFailure(f"z10: Π1 — by the quay the boat eases away (x {a['x']:.1f} → {b['x']:.1f}, k {a['k']:.3f} → {b['k']:.3f})")
    g.shoot("z10-boat-quay")
    pg.set_viewport_size({"width": 390, "height": 844})
    a3, b3 = drift_over(2500)
    pg.screenshot(path=str(SHOTS / "z10-boat-390.png"))
    pg.set_viewport_size({"width": 1280, "height": 800})
    if not b3["x"] > a3["x"]:
        raise TestFailure(f"z10: Π1 at 390 — the boat still drifts ({a3}, {b3})")
    for _ in range(40):
        if pg.evaluate("() => P1BOAT") != 1 or g.state() != "more":
            break
        pg.click("#dlg", position={"x": 6, "y": 6})
    if pg.evaluate("() => P1BOAT") != 2:
        raise TestFailure(f"z10: Π1 — the boat out on the water after her lines ({pg.evaluate('() => P1BOAT')})")
    pg.wait_for_timeout(300)
    c, d = drift_over(3000)
    if not d["x"] - c["x"] > 2.5 or not d["k"] < c["k"]:
        raise TestFailure(f"z10: Π1 — out on the water the boat keeps going and shrinks (x {c['x']:.1f} → {d['x']:.1f}, k {c['k']:.3f} → {d['k']:.3f})")
    g.shoot("z10-boat-water")
    g.expect("idle")
    boat = f"quay +{b['x'] - a['x']:.1f}/3s, water +{d['x'] - c['x']:.1f}/3s (k {c['k']:.2f}→{d['k']:.2f}), 390 +{b3['x'] - a3['x']:.1f}"
    # 1. the dawn — Ελένη's question waits for Aris
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 340, "f": {"danai": 1, "danaiP": "prom", "eleRec": 1, "eleD": 0, "eleSl": 0, "eleAsk": 0, "mk": "free"}})
    pg.evaluate("() => dawnTalk()")
    said, end = _w_said(g)
    opts = pg.locator("#opts .opt").all_inner_texts()
    if end != "opts" or not _sleep_asked(g) or pg.evaluate("() => $('#who').textContent") != "Ελένη" or len(opts) < 2 \
            or set(opts) != {"«Χτες.»", "«Δεν θυμάμαι.»", "«…»"}:   # Ζ9ε3: a third answer, the silence (eleConf)
        raise TestFailure(f"z10: the dawn — Ελένη asks and waits, three answers in his voice ({end}, {g.dlg_text()!r}, {opts})")
    if said and said[-1][0] == "Άρης" or any(x[1] == "Χτες." for x in said):
        raise TestFailure(f"z10: no answer said for him before he chooses ({said[-3:]})")
    hold = pg.evaluate("() => { const h = window.__FAROS_HOLD; window.__FAROS_HOLD = 0; return h; }")   # the real timing: does it wait?
    pg.wait_for_timeout(5000)
    st = pg.evaluate("() => ({opts: document.querySelectorAll('#opts .opt').length, sl: S.f.eleSl || null, who: $('#who').textContent, t: S.t})")
    pg.evaluate("(h) => { window.__FAROS_HOLD = h; }", hold)
    if st["opts"] != 3 or st["sl"] or st["who"] != "Ελένη":
        raise TestFailure(f"z10: 5″ later the question still waits — no timer, no answer given for him ({st})")
    g.shoot("z10-ele-ask")
    # a walk away: the question vanishes, unanswered; the next touch of Maria (the dawn's talk is hers) asks it again (↺)
    ground(620, 470)
    pg.wait_for_function("() => !document.querySelectorAll('#opts .opt').length", timeout=STEP_TIMEOUT)
    st = pg.evaluate("() => ({sl: S.f.eleSl || null, pend: [...PEND.keys()], dl: JSON.parse(JSON.stringify(S.f.dl || {}))})")
    if st["sl"] or "harbor:maria" not in st["pend"]:
        raise TestFailure(f"z10: walking away left the question unanswered and kept for later ({st})")
    _k1_said(g)
    g.expect("idle")
    g.hit("maria", expect=None)
    r2, end = _w_said(g)
    if end != "opts" or "Ύπνος, Άρη. Πότε;" not in g.dlg_text() or pg.evaluate("() => $('#who').textContent") != "Ελένη":
        raise TestFailure(f"z10: ↺ — she asks it again in other words ({end}, {g.dlg_text()!r})")
    g.choose("«Δεν θυμάμαι.»", expect=None)
    r3, end = _w_said(g)
    j = " ".join(x[1] for x in r3)
    if "Αυτό τουλάχιστον είναι αλήθεια." not in j or "Η μικρή μέτραγε τον φάρο" not in j or pg.evaluate("() => S.f.eleSl") != "true":
        raise TestFailure(f"z10: her answer to «Δεν θυμάμαι.», then the dawn goes on ({[x[1] for x in r3][:5]})")
    # after a load: the question cut and saved, asked again on Maria's touch
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 340, "f": {"danai": 1, "danaiP": "try", "eleRec": 0, "eleGive": 0, "eleD": 0, "eleSl": 0, "eleAsk": 0, "dawnDone": 0, "mk": "free"}})
    pg.evaluate("() => { dlReset(); dawnTalk(); }")
    _, end = _w_said(g)
    if end != "opts" or not _sleep_asked(g):
        raise TestFailure(f"z10: the question before the load ({end})")
    pg.evaluate("() => { dlAway(); save(); resume(JSON.parse(localStorage.getItem('faros-z'))); }")
    pg.wait_for_timeout(400)
    g.expect("idle")
    g.hit("maria", expect=None)
    _, end = _w_said(g)
    if end != "opts" or "Ύπνος, Άρη. Πότε;" not in g.dlg_text():
        raise TestFailure(f"z10: after a load, Maria's touch brings the question back ({end}, {g.dlg_text()!r})")
    g.choose("«Χτες.»", expect=None)
    r4, _ = _w_said(g)
    j = " ".join(x[1] for x in r4)
    if "Ψέματα. Αλλά ωραίο." not in j or "Και πάρε αυτό. Τη σελίδα." not in j or pg.evaluate("() => [S.f.eleSl, S.f.eleRec].join()") != "lie,1":
        raise TestFailure(f"z10: «Χτες.» → «Ψέματα. Αλλά ωραίο.», and the page handed over ({[x[1] for x in r4][:5]})")
    # 3. her figure on the coastguard's deck: a rim of the dawn and the bag's outline (not a flat green shape)
    deck = pg.evaluate("() => { busy = false; dlReset(); idle(); S.t = 340; render(); const d = HB.dawnDeck(); return {n: d.split(PAL.lampHi).length - 1, bag: d.includes('M551 350H561L560 358H552Z\" stroke'), strap: d.includes('M536.4 336.6L554.6 350.4')}; }")
    if deck["n"] < 5 or not deck["bag"] or not deck["strap"]:
        raise TestFailure(f"z10: Ελένη on the deck — the rim of light, the bag's outline and strap ({deck})")
    pg.wait_for_timeout(400)
    p0 = pg.evaluate(SVG_TO_CLIENT_JS, [470, 296])
    p1 = pg.evaluate(SVG_TO_CLIENT_JS, [610, 388])
    pg.screenshot(path=str(SHOTS / "z10-deck-zoom.png"), clip={"x": p0[0], "y": p0[1], "width": p1[0] - p0[0], "height": p1[1] - p0[1]})
    g.shoot("z10-dawn")
    # 4. Danae's photo in the café — a close-up
    pg.evaluate("""() => { busy = false; dlReset(); Object.assign(S.f, {danai: 1, danaiP: 'prom', cafe: 1, cafeIn: 1}); CYC.go('2.Α', {quiet: 1});
      goto('cafe', 600, 450); render(); idle(); }""")
    g.expect("idle")
    g.hit("danaiPh", expect=None)
    pg.wait_for_selector('#cu.ready[data-cu="danai"]', timeout=STEP_TIMEOUT)
    ph = pg.evaluate("() => ({ttl: $('#cuT').textContent, dev: !!document.querySelector('#cu .cu-photo.dev'), key: DLC && DLC.key, svg: document.querySelectorAll('#cuArt svg path').length})")
    if ph["ttl"] != "Η φωτογραφία της Δανάης" or not ph["dev"] or ph["key"] != "cafe:danaiPh" or ph["svg"] < 20:
        raise TestFailure(f"z10: the photo's close-up ({ph})")
    g.shoot("z10-danai-photo")
    t0 = pg.inner_text("#txt")
    pg.click("#cu .cu-photo")   # a tap on the photo: the line hurries, the close-up stays
    pg.wait_for_timeout(250)
    if not pg.evaluate("() => cuIsOpen() && cuKind() === 'danai'"):
        raise TestFailure("z10: a tap on the photo itself keeps the close-up (it hurries the line)")
    R = pg.evaluate("() => { const r = $('#cuArt').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
    pg.mouse.click(R[0] + R[2] * .08, R[1] + R[3] * .55)   # outside the photo: the wall
    pg.wait_for_function("() => !cuIsOpen()", timeout=STEP_TIMEOUT)
    _k1_said(g)
    g.expect("idle")
    if not pg.evaluate("() => PEND.has('cafe:danaiPh') || !!(S.f.dl && S.f.dl['cafe:danaiPh'])"):
        raise TestFailure("z10: a tap outside closed the close-up — what was left unsaid is kept for the next touch")
    g.hit("danaiPh", expect=None)
    pg.wait_for_selector('#cu.ready[data-cu="danai"]', timeout=STEP_TIMEOUT)
    back, end = _w_said(g)
    pg.wait_for_function("() => !cuIsOpen()", timeout=STEP_TIMEOUT)
    if end != "idle" or "Ως το πρωί. Της το υποσχέθηκα." not in " ".join(x[1] for x in back):
        raise TestFailure(f"z10: the next touch opens it again and the talk goes on, then it closes with its lines ({end}, {[x[1] for x in back]})")
    print(f"  [z10] Π1 boat drifts: {boat}; dawn: Ελένη's question waits 5″ (2 answers), walk away → ↺ by Maria's touch, after a load too;"
          f" deck: rim ×{deck['n']} + bag; café: photo close-up (tap inside keeps, outside closes, back picks up)")


def run_z10(browser, base_url, page_path, label):
    return _run_simple(browser, base_url, page_path, label, "z10", check_z10)


# --- Ζ9ε1: the love story of Aris and Ελένη (PROGRESS.md §10, docs/SCENARIO.md §13) — the first glance, her pen, the second rhythm ---
LOVE_BANNED = ("σ' αγαπώ", "σ’ αγαπώ", "σε αγαπώ", "σ' αγαπάω", "σ’ αγαπάω", "σε αγαπάω", "μ' αρέσεις", "μ’ αρέσεις", "μου αρέσεις",
               "ερωτεύ", "αγάπη μου", "σε σκέφτομαι")


def love_scan():
    """Ζ9ε1 (Κριτής): the subtext rule over ALL of js/story.js (every line of the game's story) and every dialogue line («> …») of
    SCENARIO §13 — returns the offending phrases with where they are"""
    bad = []
    st = (ROOT / "js" / "story.js").read_text(encoding="utf-8").lower()
    bad += [f"js/story.js: {w}" for w in LOVE_BANNED if w in st]
    sc = (ROOT / "docs" / "SCENARIO.md").read_text(encoding="utf-8")
    i = sc.find("## §13.")
    j = sc.find("\n## ", i + 5)
    sec = sc[i:j if j > 0 else None]
    dl = "\n".join(l for l in sec.splitlines() if l.lstrip().startswith(">") or l.lstrip().startswith("- «")).lower()
    bad += [f"SCENARIO §13: {w}" for w in LOVE_BANNED if w in dl]
    if i < 0 or len(dl) < 2000:
        bad.append(f"SCENARIO §13 not found or too short ({len(dl)})")
    return bad


def check_love1(g):
    """Ζ9ε1 — Π1 «η πρώτη ματιά»: the bow lamp on her face (P1GLANCE: the warm glow in the boat, her portrait lit by the lamp), the two
    rhythms stumble (one beat of Aris's heart and one of her pulse dropped, SND.pulse.stumble) and her pulse plays beside his
    (SND.elePulse / SND.loveSync, the same channel), «Εκατόν δέκα…», her pen (item `pen`, S.f.eleSeen, S.f.elePen = 'ele'), «Μαρία!
    Τάισέ τον» (S.f.eleCall → Maria's first line); the pen in the satchel; her pulse leaves with the boat; the pulse channel's level the
    same with and without her rhythm. Then the walk-away night (real timing): a click on the ground in the middle of her talk makes it
    vanish, the boat leaves, no pen — kyra-Maria's next touch hands it over (S.f.elePen = 'maria') and her own talk goes on. Subtext:
    no line says it. Shots love1-*.png (390x844 and 1280x800). Run alone: --only love1"""
    pg = g.page
    g.path = "love1"

    def said_until(cond, limit=80):
        out = []
        for _ in range(limit):
            if cond():
                return out
            st = g.state()
            if st != "more":
                return out
            r = pg.evaluate("() => [$('#who').textContent, $('#txt').textContent, $('#pt').dataset.who || '', $('#pt').className]")
            if not out or out[-1][1] != r[1]:
                out.append(tuple(r))
            pg.click("#dlg", position={"x": 6, "y": 6})
        raise TestFailure(f"love1: the dialogue never reached its point ({out[-3:]})")

    def subtext(lines):
        j = " ".join(x[1] for x in lines).lower()
        bad = [w for w in LOVE_BANNED if w in j]
        if bad:
            raise TestFailure(f"love1: the subtext is broken — {bad}")

    def pulse_db(ms=4000):
        v = []
        for _ in range(ms // 250):
            v.append(pg.evaluate("() => SND.meter().st.pulse"))
            pg.wait_for_timeout(250)
        v.sort()
        return v[len(v) // 2]

    scan = love_scan()
    if scan:
        raise TestFailure(f"love1: the subtext is broken — {scan}")
    # 1. a new night: the opening (the hint of how to play right after the jump), then the first glance
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => RND.ready() && P1BOAT === 1", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => SND.pulse.state().ele.on || P1GLANCE || S.f.eleSeen || has('pen')"):
        raise TestFailure("love1: nothing of the glance before it happens")
    pre = said_until(lambda: pg.evaluate("() => P1GLANCE"))
    if not pg.evaluate("() => P1GLANCE && S.f.eleSeen === 1"):
        raise TestFailure(f"love1: the glance never came ({[x[1] for x in pre][-4:]})")
    st = pg.evaluate("() => ({p: SND.pulse.state(), key: DLC && DLC.key, ctx: SND.ctx() && SND.ctx().state})")
    if not st["p"]["ele"]["on"] or st["p"]["ele"]["stumbles"] < 1 or st["key"] != "harbor:ele":
        raise TestFailure(f"love1: at the glance her pulse plays and the two rhythms stumble; the talk is hers ({st})")
    glow = pg.evaluate("() => HB.eleBoat(1).includes('url(#gGlow)\" opacity=\".9\"')")
    if not glow:
        raise TestFailure("love1: the bow lamp's glow on her figure (HB.eleBoat at the glance)")
    pg.wait_for_timeout(6000)   # a bar at 52 BPM is 4.6 s: the dropped heart and her dropped beat have both come by now
    p = pg.evaluate("() => SND.pulse.state()")
    if st["ctx"] == "running" and (p["skippedA"] < 1 or p["ele"]["skipped"] < 1 or p["ele"]["hits"] < 3 or p["pendA"] or p["ele"]["pend"]):
        raise TestFailure(f"love1: one heart of Aris and one beat of hers dropped, then her pulse goes on (skippedA {p['skippedA']}, ele {p['ele']})")
    if abs(p["ele"]["per"] - 60 / 72) > .02 or p["ele"]["sync"] != 0:
        raise TestFailure(f"love1: her own tempo (~72 BPM, sync 0) at the first glance ({p['ele']})")
    a = said_until(lambda: "Εκατόν δέκα" in pg.inner_text("#txt"))
    pg.wait_for_timeout(300)
    if st["ctx"] == "running" and pg.evaluate("() => SND.pulse.state().races") < 1:
        raise TestFailure("love1: «Εκατόν δέκα» — one bar of Aris's pulse races (SND.pulse.race)")
    if "Μπορείς να φύγεις όποτε θέλεις." not in " ".join(x[1] for x in pre[:6]):
        raise TestFailure(f"love1: the hint of how to play right after the jump ({[x[1] for x in pre[:6]]})")
    pt = pg.evaluate("() => [$('#pt').dataset.who, $('#pt').classList.contains('lamp')]")
    if pt != ["ele", True]:
        raise TestFailure(f"love1: her portrait lit by the bow lamp at «Εκατόν δέκα» ({pt})")
    sub = pg.evaluate("""() => { const r = $('#sub').getBoundingClientRect(), m = sv.getScreenCTM(), a = eleAnchor();
      return {on: $('#sub').classList.contains('on'), a, cx: r.left + r.width / 2, ax: a ? m.a * a[0] + m.e : null}; }""")
    if not sub["on"] or not sub["a"]:
        raise TestFailure(f"love1: her subtitle over her figure in the boat ({sub})")
    g.shoot("love1-glance")
    b = said_until(lambda: False)
    lines = pre + a + b
    j = " ".join(x[1] for x in lines)
    need = ["Μπορείς να φύγεις όποτε θέλεις.", "Η λάμπα της πλώρης πέφτει στο πρόσωπό της", "Γυρίζω στον—", "Εγώ θα—", "Εκατόν δέκα. Απ' τη θάλασσα είναι αυτό;", "…Απ' τη θάλασσα.",
            "Το καπάκι του, μασημένο.", "Γράψ' το. Με ώρα.", "Το τετράδιο όχι.", "Μαρία! Τάισέ τον. Της πόλης είναι.", "το τηλέφωνο της Μαρίας",
            "Η βάρκα της γιατρού γυρίζει στη Σύρο", "Ενενήντα λεπτά. …Εντάξει."]
    miss = [w for w in need if w not in j]
    if miss:
        raise TestFailure(f"love1: missing {miss}")
    subtext(lines)
    g.expect("idle")
    g.require_item("pen")
    f = pg.evaluate("() => ({pen: S.f.elePen, seen: S.f.eleSeen, call: S.f.eleCall, m: S.f.elePenM || 0, glance: P1GLANCE})")
    if f != {"pen": "ele", "seen": 1, "call": 1, "m": 0, "glance": False}:
        raise TestFailure(f"love1: the flags after Π1 ({f})")
    # her pulse leaves with the boat (P1BOAT → 0)
    pg.wait_for_function("() => P1BOAT === 0", timeout=60000)
    if pg.evaluate("() => SND.pulse.state().ele.on"):
        raise TestFailure("love1: her pulse goes with her boat")
    # 2. the pen in the satchel: its icon, its name, Aris's half thought (no word of what it is)
    it = pg.evaluate("() => ({n: ITEMS.pen.n, ic: ITEMS.pen.ic.includes('<svg'), big: (ITEMS.pen.big.match(/<path/g) || []).length, d: ITX.pen.d(), x: ITX.pen.x(), icon: !!document.querySelector('#inv [data-k=\"pen\"] svg')})")
    if it["n"] != "Στυλό" or not it["ic"] or it["big"] < 8 or "Γράψ' το. Με ώρα." not in it["d"] or "μασημένο" not in it["x"] or not it["icon"]:
        raise TestFailure(f"love1: the pen in the pocket ({it})")
    subtext([("", it["d"]), ("", it["x"])])
    c = pg.evaluate("() => { const r = combine('i:pen', 'i:lantern'); return [].concat(r.t).join(' '); }")
    if not c or "καπάκι" not in c:
        raise TestFailure(f"love1: the pen with the lantern — a half thought ({c!r})")
    pg.evaluate("() => bagOpen('items')")
    pg.wait_for_selector("#bag.show")
    pg.click('#bagGrid [data-bi="pen"]')
    pg.wait_for_timeout(200)
    g.shoot("love1-bag")
    pg.keyboard.press("Escape")
    pg.wait_for_function("() => !bagIsOpen()", timeout=STEP_TIMEOUT)
    # 3. the level: her rhythm takes half the heart's share — the channel's RMS the same with and without it (§0 Β)
    lv = None
    if pg.evaluate("() => SND.ctx() && SND.ctx().state === 'running'"):
        off = pulse_db()
        pg.evaluate("() => SND.elePulse(true, {sync: 0})")
        pg.wait_for_timeout(3200)
        on = pulse_db()
        pg.evaluate("() => SND.loveSync(1)")
        pg.wait_for_timeout(3200)
        sync = pulse_db()
        per = pg.evaluate("() => SND.pulse.state().ele.per")
        pg.evaluate("() => { SND.elePulse(false); SND.loveSync(0); }")
        lv = (off, on, sync)
        if abs(on - off) > 1.0 or abs(sync - off) > 1.0:
            raise TestFailure(f"love1: the pulse channel moved with the second rhythm (off {off}, on {on}, sync {sync} dBFS)")
        if abs(per - pg.evaluate("() => { const s = SND.pulse.state(); return 60 / s.bpm * (s.meter.endsWith('/8') ? .5 : 1); }")) > .35:
            raise TestFailure(f"love1: synchronised, her period follows Aris's count ({per})")
    # 4. Maria heard the doctor: her first line knows «της πόλης»
    g.hit("maria", expect=None)
    m, end = _w_said(g)
    if not m or not m[0][1].startswith("Εσύ είσαι ο «της πόλης»;") or end != "opts":
        raise TestFailure(f"love1: Maria's first line after the doctor's call ({m[:2]}, {end})")
    g.choose("Δεν προλαβαίνω", expect="idle")
    # 5. the walk-away night (real timing): her talk vanishes at a click on the ground; no pen; Maria hands it over
    pg.evaluate("() => { localStorage.removeItem('faros-z'); }")
    pg.reload()
    pg.wait_for_selector("#start.show")
    pg.evaluate("() => { window.__FAROS_HOLD = 0; }")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.wait_for_function("() => P1GLANCE && DLC && DLC.key === 'harbor:ele'", timeout=60000)
    pg.wait_for_timeout(600)
    if pg.evaluate("() => has('pen')"):
        raise TestFailure("love1 (walk away): the pen before she gives it")
    pt = pg.evaluate(FREE_GROUND_JS, [300, 470])
    cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, pt)
    pg.mouse.click(cx, cy)
    pg.wait_for_timeout(150)
    st = pg.evaluate("() => ({key: DLC && DLC.key, sub: $('#sub').classList.contains('on') && $('#subW').textContent, glance: P1GLANCE, boat: P1BOAT, pen: has('pen'), m: S.f.elePenM, pend: [...PEND.keys()], walking: !!document.querySelector('#hero.walking')})")
    if st["key"] == "harbor:ele" or st["sub"] == "Ελένη" or st["glance"] or st["boat"] != 2 or st["pen"] or st["m"] != 1 or "harbor:ele" in st["pend"] or not st["walking"]:
        raise TestFailure(f"love1 (walk away): her talk gone at once, Aris walks, the boat leaves, no pen, nothing kept ({st})")
    g.shoot("love1-away")
    pg.wait_for_function("() => !DLC && !moving && document.querySelector('#dlg').dataset.st === 'idle'", timeout=90000)
    pg.evaluate("() => { window.__FAROS_HOLD = 1; }")
    g.hit("maria", expect=None)
    m, end = _w_said(g)
    jm = " ".join(x[1] for x in m)
    if "Η γιατρός το άφησε στη δέστρα, για σένα. Είπε «με ώρα». Εσύ ξέρεις." not in jm or "Ποιος είναι; …Α." not in jm or end != "opts":
        raise TestFailure(f"love1 (walk away): Maria hands over the pen, then her own talk goes on ({[x[1] for x in m][:7]}, {end})")
    subtext(m)
    g.require_item("pen")
    if pg.evaluate("() => [S.f.elePen, S.f.elePenM || 0, S.f.eleCall || 0].join()") != "maria,0,0":
        raise TestFailure(f"love1 (walk away): the pen from Maria ({pg.evaluate('() => [S.f.elePen, S.f.elePenM, S.f.eleCall]')})")
    if "κυρα-Μαρία" not in pg.evaluate("() => ITX.pen.d()"):
        raise TestFailure("love1 (walk away): the pen's line knows where it came from")
    g.choose("Δεν προλαβαίνω", expect="idle")
    # a second touch: no second pen
    g.hit("maria", expect=None)
    _w_said(g)
    if pg.evaluate("() => S.inv.filter(k => k === 'pen').length") != 1:
        raise TestFailure("love1: one pen, never two")
    # 6. Maria touched while Ελένη is still talking: the boat leaves at once, Maria talks (no pen «from the bollard» while the boat is
    # still out), the departure's lines come once he is free; the pen at the next touch of Maria, after the boat is gone
    pg.evaluate("() => { localStorage.removeItem('faros-z'); }")
    pg.reload()
    pg.wait_for_selector("#start.show")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    said_until(lambda: pg.evaluate("() => P1GLANCE"))
    pg.locator('#hs [data-h="maria"]').click()
    pg.wait_for_function("() => DLC && DLC.key === 'harbor:maria'", timeout=STEP_TIMEOUT)
    m1, end = _w_said(g)
    j1 = " ".join(x[1] for x in m1)
    if "δέστρα" in j1 or pg.evaluate("() => has('pen') || P1BOAT === 1 || P1NARR") or end != "opts":
        raise TestFailure(f"love1 (Maria mid-talk): her own talk first, no pen yet, the boat out, the departure held ({[x[1] for x in m1][:3]}, {end})")
    g.choose("Δεν προλαβαίνω", expect=None)
    tail, _ = _w_said(g)
    # Κριτής (Ζ9ε1 r2): the departure may start — and run to its end — inside the _w_said above (timing race); take its lines from either
    dep = []
    if not pg.evaluate("() => P1NARR && !DLC"):
        pg.wait_for_function("() => P1NARR && DLC && DLC.key === null", timeout=STEP_TIMEOUT)
        dep, _ = _w_said(g)
    dep = tail + dep
    if "Η βάρκα της γιατρού γυρίζει στη Σύρο" not in " ".join(x[1] for x in dep):
        raise TestFailure(f"love1 (Maria mid-talk): the departure's lines once he is free ({[x[1] for x in dep][:3]})")
    pg.wait_for_function("() => P1BOAT === 0", timeout=60000)
    g.expect("idle")
    g.hit("maria", expect=None)
    m2, _ = _w_said(g)
    if "Η γιατρός το άφησε στη δέστρα" not in " ".join(x[1] for x in m2) or not pg.evaluate("() => has('pen') && S.f.elePen === 'maria'"):
        raise TestFailure(f"love1 (Maria mid-talk): the pen at the next touch, the boat gone ({[x[1] for x in m2][:4]})")
    g.expect("idle")
    print(f"  [love1] Π1 glance: P1GLANCE, eleSeen, her pulse on (72 BPM, sync 0), stumble: Aris {p['skippedA']} heart + her {p['ele']['skipped']} beat dropped;"
          f" pen 'ele', eleCall → Maria's line; pulse channel off/on/sync = {lv} dBFS; walk away → no pen, boat leaves, Maria hands it over ('maria')")


def run_love1(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "love1", check_love1)
    finally:
        b2.close()


# --- Ζ9ε2: the love story, cycles 1–3 (docs/SCENARIO.md §13: Κ1.Σ, Κ1.Α, Κ2.Α, Κ2.Τ–Κ3, Κ3.Τ → Κ4.Σ) ---
LOVE2_K2_JS = """(o) => { busy = false; cuClose(1); dlReset(); if (typeof bagIsOpen === 'function' && bagIsOpen()) bagClose();
  for (const k of ['eleAns', 'eleWhyQ', 'eleT', 'eleRec', 'danai', 'danaiP', 'danaiEnd', 'danaiCut', 'danaiAsked', 'k2cafe', 'eleRadio', 'stCall', 'vitals']) delete S.f[k];
  Object.assign(S.f, {maria: 1, coffee: 'later', unlocked: 1, log: 1, box: 1, lantern: 1, cave: 1, metN: 1, n1: 'know', bagTaken: 1, bagLeft: 1,
    fuseIn: 1, power: 1, k1lit: 1, k1wave: 1, sawN: 1, cafeCall: 1, cafeIn: 1, cafe: 1, k1cup: 1, stay: 'yes', vla: 1, vlaK1: 1, k1out: 1, argosLog: 1, creator: 1, racks: 1, walls: 1,
    k2call: 1, k2callA: 1, refused: 1, k2found: 1, argos: 'advisor', k2lit: 1, lefIn: 1, lefC: 0, k2callC: 1, beam: 1}, o || {});
  S.t = 182; window.__FAROS_BREATH = 1e6; S.cyc = {id: '2.Λ', t0: 182, rt: 0, bt: 0}; CYC.go('2.Α', {quiet: 1}); goto('cafe', 360, 470); render(); idle(); k2Arrive(); }"""


def check_love2(g):
    """Ζ9ε2 — the love story through cycles 1–3 (SCENARIO §13): Κ1.Σ her pen used on the monument, the logbook, the board before the
    switches (the order only once the logbook is read) and anywhere else — her pulse for 12″ at sync .15, never in 2.Τ/3.Σ/3.Λ/3.Α;
    Κ1.Α Maria's tease (eleCall or not; no pulse); Κ2.Α her question on the café's telephone after the page — it waits (no answer given,
    no timer), each answer → S.f.eleAns, a walk away → ↩ by Lefteris + ↺ in her words, after a load too (redo), 'none' when the twist
    comes; «Εκατόν δέκα, είχες πει» only with eleSeen + the pen from her hand; her pulse sync .35 → .5 at «02:10», off with the
    receiver; Κ3.Σ1 ΑΡΓΟΣ counts her voice (said again after a walk away); Κ3.Α Markos; Κ3.Τ → Κ4.Σ the VHF on his belt at the first
    change of scene (S.f.eleRadio, two stumbles, the corner lamp, no portrait; held while a close-up is open). Subtext: no line says it.
    Shots love2-*.png (390x844 and 1280x800). Run alone: --only love2"""
    pg = g.page
    g.path = "love2"
    g.auto_why = False
    ele = lambda: pg.evaluate("() => SND.pulse.state().ele")
    allL = []

    def need(lines, *words):
        j = " ".join(x[1] for x in lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"love2: missing {miss} in {[x[1] for x in lines][:12]}")

    def subtext(lines):
        j = " ".join(x[1] for x in lines).lower()
        bad = [w for w in LOVE_BANNED if w in j]
        if bad:
            raise TestFailure(f"love2: the subtext is broken — {bad}")

    def said(limit=80):
        out, end = _w_said(g, limit)
        allL.extend(out)
        return out, end

    def ground(x, y):
        p = pg.evaluate(FREE_GROUND_JS, [x, y])
        cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, p)
        pg.mouse.click(cx, cy)

    def use_pen(hid):
        pg.evaluate("() => { busy = false; if (DLC) { DLC = null; } idle(); SND.elePulse(false); }")
        g.use("pen", hid, expect=None)
        return said()

    scan = love_scan()
    if scan:
        raise TestFailure(f"love2: the subtext is broken — {scan}")
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.evaluate("() => { window.__FAROS_HOLD = 1; }")
    _w_said(g)
    # 1. Κ1.Σ — the pen in the search (harbour: the monument; anything else); her pulse 12″ at sync .15
    pg.evaluate("""() => { busy = false; dlReset(); P1BOAT = 0; P1GLANCE = false; Object.assign(S.f, {maria: 1, coffee: 'later', eleSeen: 1, eleCall: 1}); delete S.f.elePenM;
      elePenGot('ele'); window.__FAROS_BREATH = 1e6; CYC.go('1.Σ', {quiet: 1}); S.t = 137; goto('harbor', 420, 450); render(); drawInv(); idle(); }""")
    g.expect("idle")
    m, end = use_pen("plaque")
    need(m, "Ένα οχτώ οχτώ εφτά. Το γράφω στην παλάμη. …Με ώρα, θα έλεγε. " + pg.evaluate("() => hmWords(S.t)") + ".")
    if pg.evaluate("() => [hmWords(137), hmWords(150), hmWords(180), hmWords(201)].join('|')") != "Δύο και δεκαεφτά|Δύο και μισή".replace("μισή", "τριάντα") + "|Τρεις ακριβώς|Τρεις και είκοσι ένα":
        raise TestFailure(f"love2: the hour in words ({pg.evaluate('() => [hmWords(137), hmWords(150), hmWords(180), hmWords(201)]')})")
    e = ele()
    if not e["on"] or abs(e["sync"] - .15) > .001 or not pg.evaluate("() => S.f.penU.mon === 1 && S.notes.some(n => n.includes('1887'))"):
        raise TestFailure(f"love2: Κ1.Σ the monument — her pulse at sync .15, the note ({e})")
    m2, _ = use_pen("plaque")
    need(m2, "Όχι. Αυτό είναι για να γράφω. Με ώρα.")
    m3, _ = use_pen("boat")
    need(m3, "Όχι. Αυτό είναι για να γράφω. Με ώρα.")
    if any("οχτώ οχτώ" in x[1] for x in m2 + m3):
        raise TestFailure("love2: Κ1.Σ — the monument's line once")
    # inside: the board before the switches (the order only once the logbook is read), then the logbook's margin
    pg.evaluate("() => { busy = false; idle(); delete S.f.log; delete S.f.power; delete S.f.fuseIn; S.f.unlocked = 1; S.t = 150; goto('inside', 400, 450); render(); idle(); }")
    g.expect("idle")
    m, _ = use_pen("box")
    need(m, "Δεν ξέρω ακόμα τι θέλει αυτό το κουτί.")
    if any("Β, Γ, Α" in x[1] for x in m) or pg.evaluate("() => !!S.f.penU.box"):
        raise TestFailure("love2: Κ1.Σ — «Β, Γ, Α» only once he knows the order (Κριτής Ζ9ε1, μη-φραγμός 6)")
    pg.evaluate("() => { S.f.log = 1; }")
    m, _ = use_pen("box")
    need(m, "Β, Γ, Α. Το γράφω στο χέρι. Το μελάνι της γλιστράει στον ιδρώτα.")
    m2, _ = use_pen("box")
    need(m2, "Όχι. Αυτό είναι για να γράφω.")
    m, _ = use_pen("log")
    need(m, "Στο περιθώριο, κάτω από το «22:40» του Στάθη, γράφεις: «" + pg.evaluate("() => hm(S.t)") + " — Άρης. Ο φάρος σβηστός.»", "Τώρα έχει κι εμένα.")
    e = ele()
    if not e["on"] or abs(e["sync"] - .15) > .001:
        raise TestFailure(f"love2: Κ1.Σ the logbook — her pulse ({e})")
    g.shoot("love2-pen")
    # the guard: never in 2.Τ, 3.Σ, 3.Λ, 3.Α — neither the uses nor the pen's close-up in the satchel
    for ph in ("2.Τ", "3.Σ", "3.Λ", "3.Α"):
        r = pg.evaluate("""(ph) => { busy = false; idle(); SND.elePulse(false); S.f.penU = {}; S.cyc = {id: ph, t0: S.t, rt: 0, bt: 0};
          penUse('log'); const a = SND.pulse.state().ele.on; busy = false; idle(); bagOpen('items'); closeUp('i:pen'); const b = SND.pulse.state().ele.on; closeUpOff(); bagClose();
          return [a, b]; }""", ph)
        if r != [False, False]:
            raise TestFailure(f"love2: Κ1.Σ — her pulse silent in {ph} (use, close-up: {r})")
    r = pg.evaluate("""() => { busy = false; idle(); SND.elePulse(false); S.cyc = {id: '2.Σ', t0: S.t, rt: 0, bt: 0}; bagOpen('items'); closeUp('i:pen');
      const b = SND.pulse.state().ele; closeUpOff(); bagClose(); SND.elePulse(false); return [b.on, b.sync, SND.pulse.state().ele.sync]; }""")
    if r != [True, .15, 0]:
        raise TestFailure(f"love2: the pen's close-up in 2.Σ plays her pulse; closed, loveSync is back at 0 (Κριτής Ζ9ε1, μη-φραγμός 4) ({r})")
    print(f"  [love2] Κ1.Σ: monument «{m and 'Δύο και δεκαεφτά'}», box gated by the logbook, logbook margin, once each; pulse 12″ sync .15, silent in 2.Τ–3.Α")
    # 2. Κ1.Α — Maria's tease, both versions; her pulse is not heard here
    for call, want, no in ((1, "Η γιατρός είπε να σε ταΐσω. Δεν το λέει για όλους, να ξέρεις.", "μου φώναξε"),
                           (0, "Η γιατρός, φεύγοντας, μου φώναξε να σε ταΐσω. Εσύ είχες κιόλας φύγει. Της πόλης.", "Δεν το λέει για όλους")):
        pg.evaluate("""(c) => { busy = false; dlReset(); idle(); Object.assign(S.f, {power: 1, fuseIn: 1, k1lit: 1, k1wave: 1, cafeCall: 1, eleCall: c}); delete S.f.cafeIn; delete S.f.cafe;
          S.cyc = {id: '1.Λ', t0: 160, rt: 0, bt: 0}; S.t = 160; CYC.go('1.Α', {quiet: 1}); goto('cafe', 360, 470); render(); idle(); SND.elePulse(true, {sync: .15}); cafeArrive(); }""", call)
        m, _ = said()
        need(m, "Της πόλης είσαι, παιδί μου.", want, "Του Πειραιά είναι.")
        j = " ".join(x[1] for x in m)
        if no in j or j.index("Της πόλης είσαι") > j.index(want) or j.index(want) > j.index("Του Πειραιά"):
            raise TestFailure(f"love2: Κ1.Α — the tease after «Της πόλης είσαι», before the food ({call})")
        if call:
            need(m, "…Από τη βάρκα σ' το φώναξε.", "«δώσ' του ένα νερό» είπε. Νερό.", "Ύστερα ένα τρίτο.")
        if ele()["on"]:
            raise TestFailure("love2: Κ1.Α — her pulse is not heard in Maria's breath")
        if call:
            g.shoot("love2-tease")
    print("  [love2] Κ1.Α: Maria's tease (eleCall / not), her pulse silent")
    # 3. Κ2.Α — her question on the café's telephone, after the page: it waits; each answer → eleAns
    pg.evaluate(LOVE2_K2_JS, {})
    m, end = said()
    if end != "opts" or "Θα μείνει αναμμένος" not in g.dlg_text():
        raise TestFailure(f"love2: Κ2.Α — Danae first ({end})")
    g.choose("«Ως το πρωί. Σ' το υπόσχομαι.»", expect=None)
    sy = {}
    m, end = [], None
    for _ in range(80):
        st = g.state()
        if st != "more":
            end = st
            break
        r = pg.evaluate("() => [$('#who').textContent, $('#txt').textContent, $('#pt').dataset.who || '', $('#pt').dataset.x || '']")
        if not m or m[-1][1] != r[1]:
            m.append(tuple(r))
            if r[1].startswith("Άρη. Η Ελένη."):
                sy["call"] = ele()
        pg.click("#dlg", position={"x": 6, "y": 6})
    allL.extend(m)
    need(m, "Σου στέλνω τη σελίδα.", "Και κοιμήσου λίγο.", "Κάτι ακόμα. Δεν είναι για το τετράδιο.")
    if any("Κλείνει πριν" in x[1] or "κρεμάει το ακουστικό" in x[1] for x in m):
        raise TestFailure("love2: Κ2.Α — she does not hang up before her question")
    q = pg.evaluate("() => ({t: $('#txt').textContent, who: $('#who').textContent, pt: $('#pt').dataset.who, n: document.querySelectorAll('#opts .opt').length, ans: S.f.eleAns || null, q: S.f.eleWhyQ, rec: S.f.eleRec, call: ELECALL})")
    if end != "opts" or "Γιατί ήρθες εσύ απόψε; Δεν ήταν βάρδια σου." not in q["t"] or q["who"] != "Ελένη" or q["n"] != 3 or q["ans"] or q["q"] != 1 or q["rec"] != 1 or not q["call"]:
        raise TestFailure(f"love2: Κ2.Α — her question waits, three answers ({end}, {q})")
    e = ele()
    if not sy.get("call", {}).get("on") or not e["on"] or abs(e["sync"] - .35) > .001:
        raise TestFailure(f"love2: Κ2.Α — her pulse on the line, sync .35 ({sy}, {e})")
    pg.wait_for_timeout(5000)   # no timer, no answer given for him
    if g.state() != "opts" or pg.evaluate("() => S.f.eleAns || null") or "Γιατί ήρθες εσύ" not in g.dlg_text():
        raise TestFailure("love2: Κ2.Α — the question must wait (no timer, no automatic answer)")
    g.shoot("love2-why")
    # walk away: the question vanishes, her pulse goes; Lefteris (↩) and her ↺
    ground(560, 470)
    pg.wait_for_timeout(200)
    st = pg.evaluate("() => ({dlc: !!DLC, pend: PEND.has('cafe:lef'), ans: S.f.eleAns || null, on: SND.pulse.state().ele.on})")
    if st != {"dlc": False, "pend": True, "ans": None, "on": False}:
        raise TestFailure(f"love2: Κ2.Α walk away — gone, kept, unanswered, her pulse gone ({st})")
    pg.wait_for_function("() => !moving", timeout=STEP_TIMEOUT)
    g.hit("lef", expect=None)
    m, end = said()
    if not m or m[0][1] != "Η γιατρός. Σε ρώτησε κάτι. Περιμένει." or end != "opts" or "Λοιπόν; Γιατί εσύ, απόψε;" not in g.dlg_text() or not ele()["on"]:
        raise TestFailure(f"love2: Κ2.Α ↩/↺ — Lefteris, then her question in other words, her pulse back ({m[:2]}, {end}, {g.dlg_text()!r})")
    # after a load: asked again (redo)
    pg.evaluate("() => { dlAway(); save(); resume(JSON.parse(localStorage.getItem('faros-z'))); }")
    pg.wait_for_timeout(300)
    g.expect("idle")
    if pg.evaluate("() => (S.f.dl && S.f.dl['cafe:lef'] && S.f.dl['cafe:lef'].q) || null") != "eleWhy":
        raise TestFailure(f"love2: Κ2.Α — the cut question in the save (redo) ({pg.evaluate('() => S.f.dl')})")
    g.hit("lef", expect=None)
    m, end = said()
    if end != "opts" or "Λοιπόν; Γιατί εσύ, απόψε;" not in g.dlg_text() or not any("Σε ρώτησε κάτι. Περιμένει." in x[1] for x in m):
        raise TestFailure(f"love2: Κ2.Α after a load — asked again ({m[:2]}, {end})")
    g.choose("«Το ζήτησα. Δεν κοιμάμαι τα βράδια.»", expect=None)
    m, end = [], None
    for _ in range(60):
        st = g.state()
        if st != "more":
            end = st
            break
        r = pg.evaluate("() => [$('#who').textContent, $('#txt').textContent, $('#pt').dataset.who || '', $('#pt').dataset.x || '']")
        if not m or m[-1][1] != r[1]:
            m.append(tuple(r))
            if "02:10" in r[1]:
                sy["0210"] = ele()
        pg.click("#dlg", position={"x": 6, "y": 6})
    allL.extend(m)
    need(m, "Από πότε;", "Από έναν χειμώνα. Σε άλλο νησί. Δεν πρόλαβα κάποιον.", "…Αυτό το γράφω χωρίς ώρα.", "Σ' έγραψα στο τετράδιο. 02:10.",
         "Δεν ξέρω γιατί το έγραψα. Δεν ήσουν ασθενής.", "Εκατόν δέκα, είχες πει.", "Είχα πει.", "Κανάλι 16, αν χρειαστεί.", "Κλείνει πριν της πεις «εντάξει».")
    if abs(sy.get("0210", {}).get("sync", 0) - .5) > .001:
        raise TestFailure(f"love2: Κ2.Α — «02:10»: loveSync .5 ({sy.get('0210')})")
    e = ele()
    if end != "idle" or pg.evaluate("() => S.f.eleAns") != "asked" or e["on"] or e["sync"] != 0 or pg.evaluate("() => ELECALL"):
        raise TestFailure(f"love2: Κ2.Α — eleAns 'asked'; her pulse closes with the receiver, sync back to 0 ({end}, {e})")
    g.shoot("love2-call")
    # the other answers, and the variants of «Εκατόν δέκα»
    for pick, val, want in (("«Ο Παύλος έχει μωρό δύο μηνών. Του είπα να μείνει.»", "cover", "Ή κανείς δεν σε περιμένει σπίτι."),
                            ("«Έτυχε.»", "chance", "Τίποτα δεν τυχαίνει στις δύο τα ξημερώματα, Άρη.")):
        pg.evaluate("() => { busy = false; dlReset(); idle(); delete S.f.eleAns; eleWhy(); }")
        m, end = said()
        if end != "opts":
            raise TestFailure(f"love2: Κ2.Α — asked ({end})")
        g.choose(pick, expect=None)
        m, end = said()
        need(m, want)
        if pg.evaluate("() => S.f.eleAns") != val:
            raise TestFailure(f"love2: Κ2.Α — eleAns {val}")
    for f, want, nott in (({"elePen": "maria", "eleSeen": 1}, "Το στυλό σου το 'χω. Η κυρα-Μαρία μου το 'δωσε.", "Εκατόν δέκα"),
                          ({"elePen": "maria", "eleSeen": 0}, "Το ξέρω. Της το φώναξα από τη βάρκα.", "Εκατόν δέκα"),
                          ({"elePen": None, "eleSeen": 1}, "Έφυγες πριν σου πω «καλή νύχτα». Δεν ήταν.", "Εκατόν δέκα"),
                          ({"elePen": "ele", "eleSeen": 0}, "Έφυγες πριν σου πω «καλή νύχτα».", "Εκατόν δέκα")):
        pg.evaluate("(f) => { busy = false; dlReset(); idle(); for (const k in f) { if (f[k] === null) delete S.f[k]; else S.f[k] = f[k]; } eleTail([]); }", f)
        m, _ = said()
        need(m, want)
        if any(nott in x[1] for x in m):
            raise TestFailure(f"love2: «Εκατόν δέκα, είχες πει» only with eleSeen and the pen from her hand ({f})")
    pg.evaluate("() => { S.f.elePen = 'ele'; S.f.eleSeen = 1; }")
    # 'none': walked away from, then the twist (Κ2.Τ) — never asked again
    pg.evaluate(LOVE2_K2_JS, {})
    said()
    g.choose("«Θα κάνω ό,τι μπορώ.»", expect=None)
    said()
    if g.state() != "opts":
        raise TestFailure("love2: Κ2.Α — the question again")
    ground(560, 470)
    pg.wait_for_function("() => !DLC && !moving", timeout=STEP_TIMEOUT)
    pg.evaluate("() => { window.__FAROS_BREATH = 1; }")
    pg.wait_for_function("() => CYC.id() === '2.Τ'", timeout=20000)
    st = pg.evaluate("() => ({ans: S.f.eleAns, pend: PEND.has('cafe:lef'), dl: !!(S.f.dl && S.f.dl['cafe:lef']), on: SND.pulse.state().ele.on, ph: CYC.id()})")
    if st["ans"] != "none" or st["pend"] or st["dl"] or st["on"] or st["ph"] != "2.Τ":
        raise TestFailure(f"love2: Κ2.Τ with the question unanswered — eleAns 'none', nothing kept ({st})")
    said()
    if pg.evaluate("() => { busy = false; idle(); eleWhy(); return !!DLC && DLC.kind === 'ask' && DLC.t.includes('Γιατί'); }"):
        raise TestFailure("love2: after 'none' the question is never asked again")
    print(f"  [love2] Κ2.Α: waits 5″, walk away → ↩ Lefteris + ↺, after a load too; 'asked'/'cover'/'chance'; «Εκατόν δέκα» only eleSeen+'ele'; 'none' at Κ2.Τ; sync .35 → .5 at 02:10 → 0")
    # 4. Κ3.Σ1 — ΑΡΓΟΣ counts her voice (only after an answer); said again on the next visit if walked away from
    for ans, want in (("cover", True), ("none", False)):
        pg.evaluate(K3_SETUP_JS, "advisor")
        pg.evaluate("(a) => { busy = false; dlReset(); idle(); delete S.f.k3con; S.f.eleAns = a; S.f.eleT = 178; SND.elePulse(true, {sync: .3}); }", ans)
        g.expect("idle")
        g.hit("argos", expect=None)
        m, _ = said()
        has = any("Γραμμή καφενείου, 02:58. Η φωνή της ανέβηκε μισό τόνο όταν είπε το όνομά σας. Ρυθμός ομιλίας: +12%." in x[1] for x in m)
        if has != want or ele()["on"]:
            raise TestFailure(f"love2: Κ3.Σ1 — ΑΡΓΟΣ counts her voice only after an answer ({ans}: {has}); her pulse silent")
        if want:
            need(m, "Καταγράφεται.", "Μην τη μετράς.", "Μετρώ τα πάντα, Άρη. Γι' αυτό με έφεραν.")
    pg.evaluate(K3_SETUP_JS, "restore")
    pg.evaluate("() => { busy = false; dlReset(); idle(); delete S.f.k3con; S.f.eleAns = 'chance'; S.f.eleT = 178; }")
    g.expect("idle")
    g.hit("argos", expect=None)
    for _ in range(3):
        pg.click("#dlg", position={"x": 6, "y": 6})
        pg.wait_for_timeout(120)
    pg.keyboard.press("Escape")   # the close-up closed by hand: the talk goes, kept for the next visit (↩)
    pg.wait_for_function("() => !DLC && !cuIsOpen()", timeout=STEP_TIMEOUT)
    g.expect("idle")
    g.hit("argos", expect=None)
    m, _ = said()
    need(m, "Μετρώ τα πάντα, Άρη.")
    if not pg.evaluate("() => S.f.k3con === 1"):
        raise TestFailure("love2: Κ3.Σ1 — the console's talk finished on the next visit")
    g.shoot("love2-argos")
    # 5. Κ3.Α — Markos heard her on the machine's channel (silent at the glass, once)
    pg.evaluate("""() => { busy = false; cuClose(1); dlReset(); Object.assign(S.f, {hatch: 1, hatchOpen: 1, hatchUps: 1, vaultIn: 1, mSeenA: 1, mSeen: 1, mHope: 1, eleRec: 1}); delete S.f.mkEle; delete S.f.mLife;
      S.f.mq = {}; S.cyc = {id: '3.Σ', t0: 192, rt: 0, bt: 0}; CYC.go('3.Α', {quiet: 1}); goto('vault', 560, 440); render(); idle(); SND.elePulse(true); markosLife(); }""")
    m, _ = said()
    need(m, "Η γιατρός; Την άκουσα στο κανάλι του, πριν μια ώρα. Της έστειλε ευγενικό μήνυμα.", "Κοίτα. Όποιον αγαπάς, τον κάνεις μεταβλητή. Το 'μαθε από μένα κι αυτό.")
    if ele()["on"] or pg.evaluate("() => S.f.mLife || 0") or "mkEle" in pg.evaluate("() => Object.keys(S.f.mq)"):
        raise TestFailure("love2: Κ3.Α — Markos's lines: her pulse silent, the life lines untouched")
    pg.evaluate("() => { busy = false; idle(); markosLife(); }")
    m, _ = said()
    if any("Η γιατρός;" in x[1] for x in m):
        raise TestFailure("love2: Κ3.Α — Markos's lines once")
    # 6. Κ3.Τ → Κ4.Σ — the VHF at the first change of scene
    pg.evaluate("() => { busy = false; cuClose(1); dlReset(); idle(); }")
    pg.evaluate(K4_SETUP_JS, {"argos": "advisor", "mk": "free", "f": {"eleAns": "asked", "eleRec": 1}, "inv": ["lantern"]})
    g.expect("idle")   # (the setup's own goto is a change of scene after Κ3.Τ: start again from the cape)
    pg.evaluate("() => { busy = false; idle(); delete S.f.eleRadio; CYC.go('3.Τ', {quiet: 1}); CYC.go('4.Σ', {quiet: 1}); }")
    pg.wait_for_timeout(300)
    if pg.evaluate("() => S.f.eleRadio || 0"):
        raise TestFailure("love2: the VHF only at a change of scene")
    st0 = pg.evaluate("() => ({r: S.f.eleRadio || 0, s: SND.pulse.state().ele.stumbles})")
    g.expect("idle")
    pg.evaluate("() => { window.__FAROS_HOLD = 1; }")
    g.hit("toHarbor", expect=None)
    pg.wait_for_function("() => S.f.eleRadio === 1 && S.scene === 'harbor'", timeout=STEP_TIMEOUT)
    rad, shot = [], False
    for _ in range(30):
        stt = g.state()
        if stt != "more":
            break
        r = pg.evaluate("() => [$('#who').textContent, $('#txt').textContent, $('#pt').dataset.who || '', $('#pt').dataset.x || '']")
        if not rad or rad[-1][1] != r[1]:
            rad.append(tuple(r))
            if r[0] == "Ελένη (ασύρματος)" and not shot:
                pg.wait_for_timeout(250)
                v = pg.evaluate("""() => { const e = $('#vhf'), st = $('#stage').getBoundingClientRect(), r = e.getBoundingClientRect(), s = $('#sub').getBoundingClientRect();
                  const ov = !(r.right < s.left || r.left > s.right || r.bottom < s.top || r.top > s.bottom);
                  return {on: e.classList.contains('on'), rx: e.classList.contains('rx'), inside: r.left >= st.left && r.right <= st.right && r.top >= st.top && r.bottom <= st.bottom,
                    sub: $('#sub').classList.contains('on'), far: $('#sub').classList.contains('far'), ov, pt: $('#pt').dataset.who || '', on2: SND.pulse.state().ele.on, sync: SND.pulse.state().ele.sync}; }""")
                if not (v["on"] and v["rx"] and v["inside"] and v["sub"] and v["far"] and not v["ov"] and v["pt"] == "" and v["on2"] and abs(v["sync"] - .6) < .001):
                    raise TestFailure(f"love2: the VHF — the corner lamp with its waveform, her voice at the top, no portrait, her pulse sync .6 ({v})")
                g.shoot("love2-radio")
                for w, h in ((390, 844),):
                    pg.set_viewport_size({"width": w, "height": h})
                    pg.wait_for_timeout(200)
                    v2 = pg.evaluate("""() => { const e = $('#vhf').getBoundingClientRect(), s = $('#sub').getBoundingClientRect(), st = $('#stage').getBoundingClientRect();
                      return {inside: e.left >= st.left && e.right <= st.right && e.top >= st.top && e.bottom <= st.bottom, ov: !(e.right < s.left || e.left > s.right || e.bottom < s.top || e.top > s.bottom)}; }""")
                    pg.set_viewport_size({"width": 1280, "height": 800})
                    if not v2["inside"] or v2["ov"]:
                        raise TestFailure(f"love2: the VHF lamp at 390x844 — inside the stage, clear of the subtitle ({v2})")
                shot = True
        pg.click("#dlg", position={"x": 6, "y": 6})
    allL.extend(rad)
    need(rad, "Στη ζώνη σου, ο ασύρματος ξυπνά. Παράσιτα. Μετά φωνές.", "Λιμενικό τέσσερα-ένα-δύο. Ψάχνουμε τη σημαδούρα των Ξερών.", "—δεν βλέπω τίποτα από δω. Άρη, αν ακ—",
         "Παράσιτα.", "Ένα. Δύο. …Εντάξει.")
    pg.wait_for_timeout(1500)
    st = pg.evaluate("() => ({r: S.f.eleRadio, s: SND.pulse.state().ele.stumbles, on: SND.pulse.state().ele.on, sync: SND.pulse.state().ele.sync, vhf: $('#vhf').classList.contains('on')})")
    if not shot or st["r"] != 1 or st["s"] - st0["s"] != 2 or st["on"] or st["sync"] != 0 or st["vhf"]:
        raise TestFailure(f"love2: the VHF — eleRadio, two stumbles, then her pulse and the lamp go ({st0} → {st}, shot {shot})")
    g.expect("idle")
    g.hit("toTower", expect="idle")
    if pg.evaluate("() => S.f.eleRadio") != 1 or any(x[1].startswith("Στη ζώνη σου") for x in _w_said(g)[0]):
        raise TestFailure("love2: the VHF once")
    # a close-up open at the change of scene: it is heard as the close-up closes
    pg.evaluate(K4_SETUP_JS, {"argos": "advisor", "mk": "free", "f": {}, "inv": ["lantern"]})
    g.expect("idle")
    pg.evaluate("() => { busy = false; idle(); delete S.f.eleRadio; CYC.go('3.Τ', {quiet: 1}); CYC.go('4.Σ', {quiet: 1}); goto('harbor', 420, 450); cuOpen('pad'); }")   # an active close-up (the idle() above closes a passive one)
    pg.wait_for_timeout(1500)
    if pg.evaluate("() => S.f.eleRadio || 0"):
        raise TestFailure("love2: the VHF waits while a close-up is open")
    pg.evaluate("() => cuClose()")
    pg.wait_for_function("() => S.f.eleRadio === 1 && DLC && DLC.key === null", timeout=STEP_TIMEOUT)
    said()
    # saves: the new flags are kept; an old save without them loads and plays
    sv = pg.evaluate("() => { save(); const s = JSON.parse(localStorage.getItem('faros-z')); return [s.f.eleRadio, s.f.eleAns]; }")
    if sv != [1, "asked"]:
        raise TestFailure(f"love2: the new flags in the save ({sv})")
    pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('faros-z')); for (const k of ['eleRadio', 'eleAns', 'eleWhyQ', 'eleT', 'penU', 'mkEle', 'elePen', 'eleSeen', 'eleCall', 'elePenM']) delete s.f[k];
      s.inv = s.inv.filter(k => k !== 'pen'); busy = false; dlReset(); resume(s); }""")
    pg.wait_for_timeout(500)
    g.expect("idle")
    subtext(allL)
    print(f"  [love2] Κ3.Σ1 ΑΡΓΟΣ / Κ3.Α Markos; the VHF: eleRadio, stumbles +2, corner lamp (no portrait), held under a close-up; {len(allL)} lines, subtext kept")


def run_love2(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "love2", check_love2)
    finally:
        b2.close()


# --- Ζ9ε3: the love story's climax, confession and judgement (docs/SCENARIO.md §13: Κ4.Λ, Κ4.Α, Κ4.Τ, Κρίση / Ε) ---
LOVE3_LAMP_JS = """(o) => { busy = false; cuClose(1); dlReset(); idle(); SND.elePulse(false); VHF = false; vhfShow(false);
  for (const k of ['eleSync', 'late', 'nHelp', 'prom', 'eleRadio']) delete S.f[k];
  Object.assign(S.f, {lit: 1, k3out: 1, k4up: 1, lensPin: 1}, o || {}); CYC.go('4.Σ', {quiet: 1}); goto('lamp', 400, 452); render(); idle(); lightUp(); }"""
LOVE3_SIGN_JS = """() => { const v = $('#vhf'); if (!v || !v.classList.contains('on')) return {on: false};
  const r = v.getBoundingClientRect(), st = $('#stage').getBoundingClientRect(), s = $('#sub').getBoundingClientRect();
  const hit = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
  const signs = [...document.querySelectorAll('#sv text')].filter(t => ['Παραλία', 'Λιμάνι', 'Έξοδος'].includes(t.textContent.trim())).map(t => t.parentNode.getBoundingClientRect())
    .filter(b => b.width && b.left < st.left + st.width / 3);
  return {on: true, inside: r.left >= st.left && r.right <= st.right && r.top >= st.top && r.bottom <= st.bottom,
    sub: $('#sub').classList.contains('on') && hit(r, s), sign: signs.some(b => hit(r, b)), n: signs.length, left: Math.round(r.left - st.left)}; }"""


def check_love3(g):
    """Ζ9ε3 — the love story's last beats (SCENARIO §13): Κ4.Λ «Τον μετράω» over the VHF (with / without Nikos, without the radio
    heard before, late → loveSync .5), S.f.eleSync; Κ4.Α the dawn question with three answers (each → eleSl / eleConf), the pen offered
    back and the 'none' statement once, a walk away (↺ via Maria, the pen line again only if it was lost), after a load (redo); Κ4.Τ her
    pulse steady while his is cut, «05:52… Δύο.» (free) or on the quay (leave, not a question); Κ.1 her pen at the report; Κ.2 «Εκείνη
    έγραψε τις ώρες. Εσύ;» once after rep 'a' / bribe; the epilogue's paragraph (hope: say / coffee / no pen; loneliness: rep 'a', bribe,
    'b' with proof) with every verdict and every other paragraph unchanged; the end card's rhythm. Also the Ζ9ε2 non-blockers: the VHF
    lamp clear of the left exit sign at 390, her pulse back inside the tail after a ↩, and on her line after the ↺. Shots love3-*.png.
    Run alone: --only love3"""
    pg = g.page
    g.path = "love3"
    g.auto_why = False
    g.auto_sleep = False
    ele = lambda: pg.evaluate("() => SND.pulse.state().ele")
    allL = []

    def need(lines, *words):
        j = " ".join(x[1] for x in lines)
        miss = [w for w in words if w not in j]
        if miss:
            raise TestFailure(f"love3: missing {miss} in {[x[1] for x in lines][:16]}")

    def lines(limit=80, watch=None):
        """click through; watch(text) → True to record the pulse / VHF on that line (keyed by text)"""
        out, seen, end = [], {}, None
        for _ in range(limit):
            st = g.state()
            if st != "more":
                end = st
                break
            r = pg.evaluate("() => [$('#who').textContent, $('#txt').textContent]")
            if not out or out[-1][1] != r[1]:
                out.append(tuple(r))
                w = watch(r[1]) if watch else None
                if w:
                    pg.wait_for_timeout(120)
                    seen[r[1]] = pg.evaluate("() => ({ele: SND.pulse.state().ele, vhf: !!(document.getElementById('vhf') && $('#vhf').classList.contains('on')), rx: !!(document.getElementById('vhf') && $('#vhf').classList.contains('rx')), pt: $('#pt').dataset.who || ''})")
                    if isinstance(w, str):
                        g.shoot(w)   # the line on screen
            pg.click("#dlg", position={"x": 6, "y": 6})
        else:
            raise TestFailure(f"love3: the dialogue never ended ({out[-3:]})")
        allL.extend(out)
        return out, end, seen

    def ground(x, y):
        p = pg.evaluate(FREE_GROUND_JS, [x, y])
        cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, p)
        pg.mouse.click(cx, cy)

    scan = love_scan()
    if scan:
        raise TestFailure(f"love3: the subtext is broken — {scan}")
    t0 = time.time()
    pg.click("#bNew")
    pg.wait_for_selector("#start", state="hidden")
    pg.evaluate("() => { window.__FAROS_HOLD = 1; }")
    _w_said(g)
    # 7. Ζ9ε2 non-blockers: her pulse back inside the tail after a ↩; after the ↺ on HER line, not before Lefteris's
    pg.evaluate(LOVE2_K2_JS, {"eleSeen": 1, "elePen": "ele"})
    lines()
    g.choose("«Ως το πρωί. Σ' το υπόσχομαι.»", expect=None)
    lines()
    g.choose("«Έτυχε.»", expect=None)
    for _ in range(30):
        if g.state() != "more" or "02:10" in pg.evaluate("() => $('#txt').textContent"):
            break
        pg.click("#dlg", position={"x": 6, "y": 6})
    pg.click("#dlg", position={"x": 6, "y": 6})   # the next line («Δεν ξέρω γιατί…») on screen: walk away there
    pg.wait_for_timeout(100)
    ground(560, 470)
    pg.wait_for_function("() => !DLC && !moving", timeout=STEP_TIMEOUT)
    if ele()["on"] or not pg.evaluate("() => PEND.has('cafe:lef')"):
        raise TestFailure("love3: the tail walked away from — her pulse gone, the rest kept")
    g.hit("lef", expect=None)
    m, end, seen = lines(watch=lambda t: True)
    first_ele = next((x for x in m if x[0] == "Ελένη"), None)
    before = [seen[x[1]]["ele"]["on"] for x in m[:m.index(first_ele)]] if first_ele else []
    if not first_ele or not seen[first_ele[1]]["ele"]["on"] or any(before) or abs(seen[first_ele[1]]["ele"]["sync"] - .5) > .001:
        raise TestFailure(f"love3: ↩ inside the tail — her pulse back on her line, at .5 ({[(x[0], x[1][:24], seen[x[1]]['ele']['on']) for x in m[:4]]})")
    need(m, "Κι ο καφές σου κρύωσε.")
    pg.evaluate(LOVE2_K2_JS, {})
    lines()
    g.choose("«Θα κάνω ό,τι μπορώ.»", expect=None)
    lines()
    ground(560, 470)
    pg.wait_for_function("() => !DLC && !moving", timeout=STEP_TIMEOUT)
    g.hit("lef", expect=None)
    pg.wait_for_function("() => !!DLC", timeout=STEP_TIMEOUT)
    st = pg.evaluate("() => ({t: $('#txt').textContent, on: SND.pulse.state().ele.on})")
    if not st["t"].startswith("Η γιατρός. Σε ρώτησε κάτι.") or st["on"]:
        raise TestFailure(f"love3: ↺ — Lefteris's line without her pulse ({st})")
    m, end, _ = lines()
    if end != "opts" or "Λοιπόν; Γιατί εσύ, απόψε;" not in g.dlg_text() or not ele()["on"] or abs(ele()["sync"] - .35) > .001:
        raise TestFailure(f"love3: ↺ — her pulse with her question ({end}, {ele()})")
    pg.evaluate("() => { busy = false; dlReset(); idle(); eleOff(); }")
    print("  [love3] Ζ9ε2 non-blockers: ↩ inside the tail (pulse on her line, .5), ↺ (pulse with her question, not Lefteris's), «σ' το φώναξε» / «Κι ο καφές»")
    pg.evaluate("() => { busy = false; cuClose(1); dlReset(); idle(); }")
    pg.evaluate(K4_SETUP_JS, {"argos": "advisor", "mk": "free", "f": {"eleAns": "asked", "eleRec": 1, "eleRadio": 1}, "inv": ["lantern"]})
    g.expect("idle")
    # 1. Κ4.Λ — with the radio heard and Nikos at the pin: «Τον μετράω», eight together, loveSync(1)
    pg.evaluate(LOVE3_LAMP_JS, {"eleRadio": 1, "nHelp": 1, "prom": "honest"})
    m, end, seen = lines(watch=lambda t: "love3-lamp" if t == "…Τον μετράω. Ένα. Δύο…" else t in ("…Τον βλέπω.", "Οκτώ."))
    need(m, "Μία αναλαμπή κάθε οκτώ δευτερόλεπτα. Ως τον ορίζοντα.", "…Τον βλέπω.", "…Τον μετράω. Ένα. Δύο…", "…τρία. Τέσσερα.", "Πέντε. Έξι.", "Εφτά—",
         "Και ξανά από την αρχή. Κανείς δεν το λέει, αλλά ξαναμετράτε.", "Οκτώ, Άρη.")
    tx = [x[1] for x in m]
    if tx.index("Μία αναλαμπή κάθε οκτώ δευτερόλεπτα. Ως τον ορίζοντα.") + 1 != tx.index("…Τον βλέπω.") or any("ξυπνά" in t for t in tx) \
            or any(t.startswith("Ένα… δύο… τρία") for t in tx):
        raise TestFailure(f"love3: Κ4.Λ — her voice right after «Ως τον ορίζοντα», the old count gone ({tx[:10]})")
    who = {x[1]: x[0] for x in m}
    if who["…Τον βλέπω."] != "Ελένη (ασύρματος)" or who["Εφτά—"] != "Νίκος" or who["…τρία. Τέσσερα."] != "Άρης":
        raise TestFailure(f"love3: Κ4.Λ — who counts ({who})")
    a, b = seen.get("…Τον βλέπω."), seen.get("…Τον μετράω. Ένα. Δύο…")
    if not a or not b or not a["vhf"] or not a["rx"] or a["pt"] or not a["ele"]["on"] or not b["ele"]["on"] or abs(b["ele"]["sync"] - 1) > .001:
        raise TestFailure(f"love3: Κ4.Λ — the VHF lamp, no portrait, her pulse; loveSync(1) at «Ένα» ({a}, {b})")
    e = ele()
    if end != "idle" or pg.evaluate("() => S.f.eleSync") != 1 or not e["on"] or abs(e["sync"] - 1) > .001 or pg.evaluate("() => $('#vhf').classList.contains('on')"):
        raise TestFailure(f"love3: Κ4.Λ — eleSync 1, the two rhythms together after it, the lamp off ({end}, {e})")
    # eight beats together: her beats fall on his (the same period / phase) for the next few seconds
    h0 = e["hits"]
    pg.wait_for_timeout(4000)
    e2 = ele()
    if e2["hits"] <= h0 or abs(e2["sync"] - 1) > .001:
        raise TestFailure(f"love3: Κ4.Λ — her pulse goes on with his ({e} → {e2})")
    print(f"  [love3] Κ4.Λ: «Τον βλέπω. …Τον μετράω.», Νίκος «Εφτά—», sync 1 ({e2['hits'] - h0} hits in 4″), eleSync 1, the VHF lamp only while she speaks")
    # the VHF lamp at 390x844 — inside the stage, clear of the subtitle and of the left exit sign (Ζ9ε2 μη-φραγμός 1)
    pg.evaluate("() => { busy = false; dlReset(); idle(); CYC.go('4.Σ', {quiet: 1}); VHF = true; vhfShow(true); goto('harbor', 420, 450); render(); }")
    for w, h in ((390, 844), (1280, 800)):
        pg.set_viewport_size({"width": w, "height": h})
        pg.wait_for_timeout(300)
        for sc in ("harbor", "lamp", "tower"):
            pg.evaluate("(s) => { goto(s, s === 'harbor' ? 420 : 400, 452); render(); }", sc)
            pg.wait_for_timeout(150)
            v = pg.evaluate(LOVE3_SIGN_JS)
            if not v["on"] or not v["inside"] or v["sign"]:
                raise TestFailure(f"love3: the VHF lamp at {w}x{h} in {sc} — inside the stage, clear of the left exit sign ({v})")
    pg.set_viewport_size({"width": 1280, "height": 800})
    pg.evaluate("() => { VHF = false; vhfShow(false); goto('lamp', 400, 452); render(); }")
    # without the radio heard before (a load): one line of narration, then the same; alone: «Εφτά. Οκτώ.»
    pg.evaluate(LOVE3_LAMP_JS, {})
    pg.wait_for_timeout(100)
    m, end, _ = lines()
    need(m, "Ο ασύρματος στη ζώνη σου ξυπνά.", "…Τον βλέπω.", "…Τον μετράω. Ένα. Δύο…", "Εφτά. Οκτώ.")
    tx = [x[1] for x in m]
    if tx.index("Ο ασύρματος στη ζώνη σου ξυπνά.") + 1 != tx.index("…Τον βλέπω.") or "Εφτά—" in tx or "Οκτώ, Άρη." in tx or pg.evaluate("() => S.f.eleSync") != 1:
        raise TestFailure(f"love3: Κ4.Λ without eleRadio / without Nikos ({tx[:12]})")
    # late: slow, low (in the words), half a sync
    pg.evaluate(LOVE3_LAMP_JS, {"late": 1, "eleRadio": 1})
    m, end, seen = lines(watch=lambda t: t.startswith("Τον βλέπω. Αργά."))
    need(m, "Τον βλέπω. Αργά. …Ένα. Δύο.", "Παράσιτα.", "…οκτώ.", "γερμένος στις Ξέρες")
    s1 = list(seen.values())
    e = ele()
    if any(x[1] == "…Τον μετράω. Ένα. Δύο…" for x in m) or not s1 or abs(s1[0]["ele"]["sync"] - .5) > .001 or pg.evaluate("() => S.f.eleSync") != .5 or abs(e["sync"] - .5) > .001:
        raise TestFailure(f"love3: Κ4.Λ late — «Αργά», Aris ends alone, loveSync .5, eleSync .5 ({s1}, {e})")
    print("  [love3] Κ4.Λ: without the radio before (narration first), alone («Εφτά. Οκτώ.»), late (sync .5); the lamp clear of the exit sign at 390/1280")
    # 2. the ✂ blackmail line at the crank (Κ4.Σ9): only with the radio heard, never late
    r = pg.evaluate("""() => { busy = false; dlReset(); idle(); S.f.late = 0; S.f.eleRadio = 1; argosLast(); const a = DLC && DLC.lines ? DLC.lines.map(l => l[1]) : [];
      busy = false; dlReset(); idle(); delete S.f.eleRadio; argosLast(); const b = DLC && DLC.lines ? DLC.lines.map(l => l[1]) : []; busy = false; dlReset(); idle();
      try { SND.pulse.keep(false); SND.pulse.mech(null); SND.pulse.lone(null); } catch (e) {} return [a.some(t => t.startsWith('Το σκάφος του Λιμενικού, ΛΣ-412')), b.some(t => t.startsWith('Το σκάφος του Λιμενικού, ΛΣ-412'))]; }""")
    if r != [True, False]:
        raise TestFailure(f"love3: Κ4.Σ9 — the ΛΣ-412 line only after the radio ({r})")
    # 3. Κ4.Α — the dawn: the pen offered back, the 'none' statement, the question waits with three answers; «Δεν θυμάμαι.» → 'say'
    dawn = {"danai": 1, "danaiP": "prom", "eleRec": 1, "eleD": 0, "eleSl": 0, "eleAsk": 0, "eleConf": 0, "elePenB": 0, "eleNoneB": 0, "dawnDone": 0, "mk": "free", "eleAns": "none", "eleSync": 1, "late": 0}
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 340, "f": dawn})
    pg.evaluate("() => { if (!has('pen')) give('pen'); drawInv(); SND.elePulse(false); dawnTalk(); }")
    m, end, _ = lines()
    need(m, "Βγάζεις το στυλό της από την τσέπη. Της το δίνεις.", "Κράτα το. Θα το θέλω πίσω. Από κοντά.", "Δεν μου είπες ποτέ γιατί ήρθες εσύ. …Δεν πειράζει. Ήρθες.")
    opts = pg.locator("#opts .opt").all_inner_texts()
    e = ele()
    if end != "opts" or set(opts) != {"«Χτες.»", "«Δεν θυμάμαι.»", "«…»"} or "Πότε κοιμήθηκες" not in g.dlg_text() or not e["on"] or abs(e["sync"] - 1) > .001 \
            or not pg.evaluate("() => has('pen') && S.f.elePenB === 1 && S.f.eleNoneB === 1"):
        raise TestFailure(f"love3: Κ4.Α — the pen offered back (kept), the statement, three answers, her pulse sync 1 ({end}, {opts}, {e})")
    if m[-1][0] == "Άρης":
        raise TestFailure("love3: Κ4.Α — no answer said for him")
    hold = pg.evaluate("() => { const h = window.__FAROS_HOLD; window.__FAROS_HOLD = 0; return h; }")
    pg.wait_for_timeout(4000)
    st = pg.evaluate("() => ({n: document.querySelectorAll('#opts .opt').length, sl: S.f.eleSl || null})")
    pg.evaluate("(h) => { window.__FAROS_HOLD = h; }", hold)
    if st != {"n": 3, "sl": None}:
        raise TestFailure(f"love3: Κ4.Α — it waits (no timer) ({st})")
    g.shoot("love3-ask")
    # walk away at the question → Maria's touch: ↺ without the pen line (it was said)
    ground(620, 470)
    pg.wait_for_function("() => !document.querySelectorAll('#opts .opt').length && !moving", timeout=STEP_TIMEOUT)
    g.expect("idle")
    g.hit("maria", expect=None)
    m, end, _ = lines()
    if end != "opts" or "Ύπνος, Άρη. Πότε;" not in g.dlg_text() or any("στυλό" in x[1] or "Ήρθες." in x[1] for x in m) or len(pg.locator("#opts .opt").all_inner_texts()) != 3:
        raise TestFailure(f"love3: Κ4.Α ↺ — the question in other words, the pen line not said twice ({[x[1] for x in m]}, {end})")
    g.choose("«Δεν θυμάμαι.»", expect=None)
    m, end, seen = lines(watch=lambda t: t == "05:43.")
    need(m, "Αυτό τουλάχιστον είναι αλήθεια.", "Εμένα δεν με έγραψες ακόμα. Τι ώρα είναι;", "Κοιτάζει το ρολόι της.", "05:43.", "Και το γράφει.",
         "Τα χέρια σας ακουμπούν στην κουπαστή. Κανείς δεν τα τραβάει.", "Για λίγο, κανείς δεν λέει τίποτα. Η θάλασσα μετράει για λογαριασμό σας.", "Η μικρή μέτραγε τον φάρο")
    tx = [x[1] for x in m]
    if tx.index("Και το γράφει.") > tx.index("Τα χέρια σας ακουμπούν στην κουπαστή. Κανείς δεν τα τραβάει.") or pg.evaluate("() => [S.f.eleSl, S.f.eleConf].join()") != "true,say" \
            or "Κάτσε. Πριν σε κάτσει η αποβάθρα." in tx:
        raise TestFailure(f"love3: Κ4.Α «Δεν θυμάμαι.» → eleSl 'true', eleConf 'say' ({tx[:8]})")
    print("  [love3] Κ4.Α: pen offered back + 'none' statement, three answers wait; walk away → ↺ via Maria (no pen twice); «Δεν θυμάμαι.» → 05:43, 'say'")
    # the pen line lost (walked away on it) → said at the start of the ↺; then a load (redo) → «…» → 'none'; late: sync .5 → 1 at «05:43»
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 340, "f": dict(dawn, eleAns="asked", eleSync=.5, danai=0)})
    pg.evaluate("() => { busy = false; dlReset(); idle(); dawnTalk(); }")
    for _ in range(60):
        if "Βγάζεις το στυλό της" in pg.evaluate("() => $('#txt').textContent") or g.state() != "more":
            break
        pg.click("#dlg", position={"x": 6, "y": 6})
    if "Βγάζεις το στυλό της" not in pg.evaluate("() => $('#txt').textContent"):
        raise TestFailure("love3: Κ4.Α — the pen line comes before the question")
    ground(620, 470)
    pg.wait_for_function("() => !DLC && !moving", timeout=STEP_TIMEOUT)
    if pg.evaluate("() => S.f.elePenB || 0"):
        raise TestFailure("love3: Κ4.Α — walked away on the pen's narration: «Κράτα το» not said yet")
    g.hit("maria", expect=None)
    m, end, _ = lines()
    tx = [x[1] for x in m]
    if end != "opts" or "Κράτα το. Θα το θέλω πίσω. Από κοντά." not in tx or "Δεν μου είπες ποτέ" in " ".join(tx):
        raise TestFailure(f"love3: Κ4.Α — the lost pen line said again before the question ({tx}, {end})")
    pg.evaluate("() => { dlAway(); save(); resume(JSON.parse(localStorage.getItem('faros-z'))); }")
    pg.wait_for_timeout(400)
    g.expect("idle")
    g.hit("maria", expect=None)
    m, end, _ = lines()
    if end != "opts" or "Ύπνος, Άρη. Πότε;" not in g.dlg_text() or any("Κράτα το" in x[1] for x in m):
        raise TestFailure(f"love3: Κ4.Α after a load — asked again (redo), the pen not twice ({[x[1] for x in m]}, {end})")
    e = ele()
    if not e["on"] or abs(e["sync"] - .5) > .001:
        raise TestFailure(f"love3: Κ4.Α after a late lamp — her pulse at .5 ({e})")
    g.choose("«…»", expect=None)
    m, end, _ = lines()
    need(m, "Δεν απαντάς. Εκείνη δεν ξαναρωτάει.", "Κάτσε. Πριν σε κάτσει η αποβάθρα.", "Τα χέρια σας ακουμπούν στην κουπαστή.")
    if pg.evaluate("() => [S.f.eleSl, S.f.eleConf].join()") != "none,none" or abs(ele()["sync"] - .5) > .001:
        raise TestFailure(f"love3: Κ4.Α «…» → 'none' / 'none', the sync stays .5 ({pg.evaluate('() => [S.f.eleSl, S.f.eleConf]')})")
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 340, "f": dict(dawn, eleAns="asked", eleSync=.5, danai=0, elePenB=1)})
    pg.evaluate("() => { busy = false; dlReset(); idle(); eleSleep(); }")
    lines()
    g.choose("«Δεν θυμάμαι.»", expect=None)
    m, end, seen = lines(watch=lambda t: t == "05:43.")
    if abs(list(seen.values())[0]["ele"]["sync"] - 1) > .001:
        raise TestFailure(f"love3: Κ4.Α — «05:43» brings a late .5 to 1 ({seen})")
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 340, "f": dict(dawn, eleAns="asked", danai=0, elePenB=1)})
    pg.evaluate("() => { busy = false; dlReset(); idle(); eleSleep(); }")
    lines()
    g.choose("«Χτες.»", expect=None)
    m, end, _ = lines()
    need(m, "Ψέματα. Αλλά ωραίο.", "Θα κοιμηθώ. Μετά τον καφέ. Στην κυρα-Μαρία — όταν ξημερώσει κανονικά.", "…Τον δικό μου σκέτο.")
    if pg.evaluate("() => [S.f.eleSl, S.f.eleConf].join()") != "lie,coffee":
        raise TestFailure("love3: Κ4.Α «Χτες.» → 'lie' / 'coffee'")
    print("  [love3] Κ4.Α: the lost pen line again at the ↺; a load (redo) → «…» 'none'; late .5 → 1 at «05:43»; «Χτες.» → 'coffee'")
    # 4. Κ4.Τ — free: his rhythm cut, hers steady (sync 0, ~72), «05:52… Δύο.»
    pg.evaluate(DAWN_JS, {"sc": "vault", "x": 300, "y": 452, "ph": "4.Τ", "t": 345, "f": {"mk": "free", "dawnDone": 1, "eleD": 1, "eleSl": "true", "eleConf": "say", "cellGo": 0, "cellSeen": 0, "k4end": 0}})
    pg.evaluate("() => { busy = false; dlReset(); idle(); SND.elePulse(true, {sync: 1}); SND.loveSync(1); window.__P3 = SND.pulse.state().breaks; cellFree(); }")
    m, end, seen = lines(watch=lambda t: "love3-cell" if t.startswith("05:52") else t.startswith("Η πόρτα του κελιού"))
    need(m, "Μέτρημα δεν είναι φροντίδα", "Ανοίγει το τετράδιο πάνω στο ράντζο. Γράφει. Δεν σε ρωτάει τίποτα.", "05:52. Κελί άδειο. Μάρτυρες: δύο.", "Σε κοιτάζει.", "Δύο.")
    tx = [x[1] for x in m]
    if tx.index("Ανοίγει το τετράδιο πάνω στο ράντζο. Γράφει. Δεν σε ρωτάει τίποτα.") < max(i for i, t in enumerate(tx) if "Μέτρημα δεν είναι φροντίδα" in t):
        raise TestFailure("love3: Κ4.Τ — after «Μέτρημα δεν είναι φροντίδα»")
    fig = pg.evaluate("() => ({npc: SC.vault.npc().map(n => n.id), a: eleAnchor(), sc: S.scene})")
    if fig["sc"] != "vault" or fig["npc"] != ["ele"] or not fig["a"]:   # Ζ10 (Κριτής Ζ9ε3, μη-φραγμός 3): her figure in room Β′, her subtitle over it
        raise TestFailure(f"love3: Κ4.Τ free — Ελένη's figure by the vitals board, her subtitle anchored to it ({fig})")
    k = [v for t, v in seen.items() if t.startswith("05:52")]
    d = [v for t, v in seen.items() if t.startswith("Η πόρτα")]
    br = pg.evaluate("() => SND.pulse.state().breaks - window.__P3")
    if not k or not k[0]["ele"]["on"] or k[0]["ele"]["sync"] != 0 or abs(k[0]["ele"]["bpm"] - 72) > 1.5 or k[0]["ele"]["stumbles"] != d[0]["ele"]["stumbles"] or br < 1 \
            or not d[0]["ele"]["on"] or d[0]["ele"]["sync"] != 0:
        raise TestFailure(f"love3: Κ4.Τ — his rhythm breaks (+{br}), hers goes on steady: sync 0, 72, no stumble ({d}, {k})")
    # leave: she was not in the cell — on the quay, when he comes up, «Τι είδες κάτω;» — Aris answers with the hour (no waiting); her pen at the report
    pg.evaluate(DAWN_JS, {"sc": "store", "x": 300, "y": 452, "ph": "4.Τ", "t": 345, "f": {"mk": "leave", "dawnDone": 1, "eleD": 1, "eleSl": "lie", "eleConf": "coffee", "cellGo": 0, "cellSeen": 0, "k4end": 0, "ele52": 0, "rep": 0, "repAsked": 0, "vlaDawn": 0}})
    pg.evaluate("() => { busy = false; dlReset(); idle(); cellLeave(); }")
    m, end, _ = lines()
    if any("05:52" in x[1] for x in m):
        raise TestFailure("love3: Κ4.Τ leave — she is not in the cell")
    if ele()["on"]:
        raise TestFailure("love3: Κ4.Τ leave — her pulse goes with the empty cell (she is not there)")
    pg.evaluate("() => { busy = false; dlReset(); idle(); goto('harbor', 420, 450); render(); idle(); report(); }")
    m, end, seen = lines(watch=lambda t: t == "Τι είδες κάτω; Πες το μου με ώρα.")
    q52 = seen.get("Τι είδες κάτω; Πες το μου με ώρα.")
    exp = pg.evaluate("() => S.f.eleSync === .5 ? .5 : 1")
    if not q52 or not q52["ele"]["on"] or abs(q52["ele"]["sync"] - exp) > .001:   # Ζ10 (Κριτής Ζ9ε3, μη-φραγμός 2): 'eleK' on her line
        raise TestFailure(f"love3: Κ4.Τ leave — her pulse back on «Τι είδες κάτω;», at the climax's sync ({q52})")
    need(m, "Τι είδες κάτω; Πες το μου με ώρα.", "Πέντε και πενήντα δύο.", "Το γράφει.", "Δεν πιάνεις το μολύβι της κυρα-Μαρίας. Βγάζεις το στυλό της Ελένης.")
    tx = [x[1] for x in m]
    if end != "opts" or "Τι γράφεις;" not in g.dlg_text() or tx.index("Τι είδες κάτω; Πες το μου με ώρα.") + 1 != tx.index("Πέντε και πενήντα δύο.") \
            or {x[0] for x in m if x[1] == "Τι είδες κάτω; Πες το μου με ώρα."} != {"Ελένη"}:
        raise TestFailure(f"love3: Κ4.Τ leave — on the quay, answered with the hour, not a waiting question; then the report with her pen ({tx[:6]}, {end})")
    pg.evaluate("() => { busy = false; dlReset(); idle(); report(1); }")
    m2, _, _ = lines()
    if any("Τι είδες κάτω" in x[1] or "Βγάζεις το στυλό" in x[1] for x in m2):
        raise TestFailure("love3: the quay line and the pen line once")
    print("  [love3] Κ4.Τ: free — ΣΠΑΣΙΜΟ for him, her pulse steady (sync 0, 72, no stumble), «05:52… Δύο.»; leave — on the quay «Πέντε και πενήντα δύο.» (her pulse back on her line); Κ.1 her pen")
    # 5. Κ.2 — «Εκείνη έγραψε τις ώρες. Εσύ;» once after rep 'a' (two wrongs justified/denied) → lost; the end without her pulse
    pg.evaluate(DAWN_JS, {"sc": "tower", "x": 600, "y": 470, "ph": "5.Κ", "t": 370, "f": {"k4end": 1, "cellSeen": 1, "mk": "free", "rep": "a", "argosLog": 1, "lieL": 1, "eleD": 1, "eleConf": "coffee",
        "verdict": 0, "reckon": 0, "bribe": 0, "proof": 0, "green": 0, "mConf": 0, "repSt": 0}})
    pg.evaluate("() => { busy = false; dlReset(); idle(); $('#end').classList.remove('show'); SND.elePulse(true, {sync: 1}); reckoning(); }")
    con = []
    for _ in range(12):
        m, end, _ = lines()
        con += m
        if end != "opts":
            break
        o = pg.locator("#opts .opt").all_inner_texts()
        if "Έρχεσαι;" in g.dlg_text():
            g.choose(o[1], expect=None)
        else:
            pg.locator("#opts .opt").nth(2 if len(con) % 2 else 1).click()
            pg.wait_for_timeout(60)
    if ele()["on"] and not pg.evaluate("() => document.querySelector('#end.show')"):
        raise TestFailure("love3: Κ.2 — alone with his conscience, her pulse silent")
    n = sum(1 for x in con if x[1] == "Εκείνη έγραψε τις ώρες. Εσύ;")
    if n != 1 or {x[0] for x in con if x[1] == "Εκείνη έγραψε τις ώρες. Εσύ;"} != {"Η συνείδησή σου"}:
        raise TestFailure(f"love3: Κ.2 — «Εκείνη έγραψε τις ώρες. Εσύ;» once, by the conscience ({n}, {[x[1] for x in con]})")
    e = g.ending()
    j = " ".join(e["after"])
    if e["title"] != "Βυθισμένος στη μιζέρια" or "Η Ελένη διάβασε την επίσημη εκδοχή: «ο φύλακας αποκοιμήθηκε στη βάρδια του»." not in j or "Να 'χει δύο. Μην του πεις τίποτα.» Και δεν ξαναπήρε." not in j \
            or e["after"][-2].startswith("Η Ελένη") is False or ele()["on"]:
        raise TestFailure(f"love3: rep 'a' → lost, the loneliness paragraph before the last line, only his heart ({e['title']}, {e['after'][-2:]}, {ele()})")
    g.shoot("love3-alone")
    pg.click('#end [data-close="end"]')
    # 6. the epilogue paragraph against the same ending without her: every verdict and every other paragraph unchanged
    cases = [("clean", {"rep": "c", "proof": 1, "eleConf": "say"}, True, ["στο καφενείο της κυρα-Μαρίας, δύο καφέδες: ένας μέτριος, ένας σκέτος.", "Το στυλό στην τσέπη του.", "Στην πρώτη γραμμή, με το στυλό του: «05:43»."], ["Ήταν ο καφές"]),
             ("forgiven", {"rep": "c", "proof": 1, "eleConf": "coffee"}, True, ["ένας σκέτος. Ήταν ο καφές που είχε πει.", "Το στυλό στην τσέπη του."], ["05:43"]),
             ("clean", {"rep": "c", "mConf": 1, "eleConf": "say", "pen": 0}, True, ["Ένα στυλό, δανεικό από το ταμείο.", "Στην πρώτη γραμμή: «05:43»."], ["στην τσέπη του"]),
             ("forgiven", {"rep": "b", "eleConf": "none"}, True, ["Έφερε δεύτερο παξιμάδι."], ["05:43", "Ήταν ο καφές"]),
             ("lost", {"rep": "b"}, False, ["«βλάβη», «μηδέν θύματα από αμέλεια»."], []),
             ("forgiven", {"rep": "b", "proof": 1}, False, ["«βλάβη»"], []),
             ("forgiven", {"rep": "b", "bribe": 1}, False, ["«βλάβη»", "ένα καινούργιο στυλό, ίδιο με το πρώτο"], []),
             ("lost", {"rep": "a", "bribe": 1}, False, ["«ο φύλακας αποκοιμήθηκε στη βάρδια του»"], []),
             ("forgiven", {"rep": "a"}, False, ["Δεν τηλεφώνησε."], [])]
    for v, f, hope, want, nott in cases:
        r = pg.evaluate("""([v, f]) => { const base = {rep: 0, proof: 0, mConf: 0, green: 0, bribe: 0, eleConf: 0, mk: 'free', cellSeen: 1, eleD: 1, eleRec: 1, late: 0, verdict: 0};
          const pen = f.pen !== 0; const o = Object.assign({}, base, f); delete o.pen;
          const run = (ele) => { $('#end').classList.remove('show'); for (const k in o) { if (o[k] === 0) delete S.f[k]; else S.f[k] = o[k]; }
            if (!ele) { delete S.f.eleD; delete S.f.eleRec; }
            if (pen && !has('pen')) give('pen'); if (!pen && has('pen')) take('pen');
            SND.elePulse(true, {sync: .3});
            const R = {fix: 1, jus: v === 'lost' ? 1 : 0, den: 0, list: [['α', 'Το παραδέχτηκε']].concat(v === 'lost' ? [['β', 'Το δικαιολόγησε']] : [])};
            if (v === 'clean') { R.fix = 0; R.list = []; }
            ending(v, R);
            return {t: $('#eT').textContent, s: $('#eV').textContent, after: [...document.querySelectorAll('#eP p')].map(p => p.textContent), lesson: $('#eL').textContent,
              ele: SND.pulse.state().ele, verdict: S.f.verdict}; };
          const a = run(false), b = run(true); return {a, b}; }""", [v, f])
        a, b = r["a"], r["b"]
        extra = [p for p in b["after"] if p not in a["after"]]
        if a["t"] != b["t"] or a["s"] != b["s"] or a["lesson"] != b["lesson"] or a["verdict"] != b["verdict"] or len(b["after"]) != len(a["after"]) + 1 or len(extra) != 1 \
                or b["after"][-2] != extra[0] or b["after"][-1] != a["after"][-1]:
            raise TestFailure(f"love3: the epilogue ({v}, {f}) — only her paragraph added, before the last line; nothing else changes ({a['t']}/{b['t']}, {extra})")
        if any(w not in extra[0] for w in want) or any(w in extra[0] for w in nott) or extra[0].startswith("Την Κυριακή") != hope:
            raise TestFailure(f"love3: the epilogue ({v}, {f}) — {'hope' if hope else 'loneliness'}: {extra[0]!r}")
        eh = b["ele"]
        if hope and (not eh["on"] or abs(eh["sync"] - 1) > .001) or not hope and eh["on"]:
            raise TestFailure(f"love3: the end card's rhythm ({v}, {f}) — hope: her pulse sync 1; loneliness: only his heart ({eh})")
        if a["ele"]["on"]:
            raise TestFailure(f"love3: no paragraph about her, no pulse of hers at the end ({v}, {f})")
        bad = [p for p in qa_end_text(extra[0])]
        if bad:
            raise TestFailure(f"love3: the paragraph's typography {bad}")
    g.shoot("love3-end")
    pg.click('#end [data-close="end"]')
    # the bribe: Κ.2 line once (after a denial)
    pg.evaluate(DAWN_JS, {"sc": "tower", "x": 600, "y": 470, "ph": "5.Κ", "t": 370, "f": {"k4end": 1, "cellSeen": 1, "mk": "free", "rep": "b", "bribe": 1, "eleD": 1, "verdict": 0, "reckon": 0, "lieL": 0, "argosLog": 0, "proof": 0}})
    pg.evaluate("() => { busy = false; dlReset(); idle(); $('#end').classList.remove('show'); reckoning(); }")
    con = []
    for _ in range(12):
        m, end, _ = lines()
        con += m
        if end != "opts":
            break
        if "Έρχεσαι;" in g.dlg_text():
            g.choose(pg.locator("#opts .opt").all_inner_texts()[0], expect=None)
        else:
            pg.locator("#opts .opt").nth(2).click()
            pg.wait_for_timeout(60)
    if sum(1 for x in con if x[1] == "Εκείνη έγραψε τις ώρες. Εσύ;") != 1:
        raise TestFailure(f"love3: Κ.2 after the bribe — the line once ({[x[1] for x in con]})")
    e = g.ending()
    if "Και δεν ξαναπήρε." not in " ".join(e["after"]) or ele()["on"]:
        raise TestFailure(f"love3: bribe — loneliness, only his heart ({e['title']})")
    pg.click('#end [data-close="end"]')
    # without rep 'a' / bribe: never
    pg.evaluate(DAWN_JS, {"sc": "tower", "x": 600, "y": 470, "ph": "5.Κ", "t": 370, "f": {"k4end": 1, "cellSeen": 1, "mk": "free", "rep": "b", "bribe": 0, "eleD": 1, "verdict": 0, "reckon": 0, "lieL": 1}})
    pg.evaluate("() => { busy = false; dlReset(); idle(); $('#end').classList.remove('show'); reckoning(); }")
    con = []
    for _ in range(12):
        m, end, _ = lines()
        con += m
        if end != "opts":
            break
        pg.locator("#opts .opt").nth(1).click()
        pg.wait_for_timeout(60)
    if any(x[1] == "Εκείνη έγραψε τις ώρες. Εσύ;" for x in con):
        raise TestFailure("love3: Κ.2 — only after rep 'a' or the bribe")
    pg.evaluate("() => { $('#end').classList.remove('show'); }")
    print(f"  [love3] Κ.2 once after rep 'a' / bribe; the epilogue: {len(cases)} cases — her paragraph only, verdicts and the rest unchanged; hope sync 1 / alone only his heart")
    # saves: the new flags kept; an old save without them loads and plays
    sv = pg.evaluate("() => { S.f.eleSync = 1; S.f.eleConf = 'say'; save(); const s = JSON.parse(localStorage.getItem('faros-z')); return [s.f.eleSync, s.f.eleConf]; }")
    if sv != [1, "say"]:
        raise TestFailure(f"love3: the new flags in the save ({sv})")
    pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('faros-z')); for (const k of ['eleSync', 'eleConf', 'elePenB', 'eleNoneB', 'ele52', 'eleSl', 'eleAsk']) delete s.f[k];
      busy = false; dlReset(); resume(s); }""")
    pg.wait_for_timeout(500)
    g.expect("idle")
    # an old save at the dawn, before the question: it is asked, three answers
    pg.evaluate(DAWN_JS, {"sc": "harbor", "t": 340, "f": {"eleRec": 1, "eleD": 1, "eleAsk": 1, "eleSl": 0, "dawnDone": 0, "mk": "free", "rep": 0, "verdict": 0, "k4end": 0, "cellGo": 0, "cellSeen": 0, "dock": 0, "reckon": 0, "bribe": 0}})
    pg.evaluate("""() => { save(); const s = JSON.parse(localStorage.getItem('faros-z')); for (const k of ['eleSync', 'eleConf', 'elePenB', 'eleNoneB']) delete s.f[k];
      busy = false; dlReset(); resume(s); }""")
    pg.wait_for_timeout(400)
    g.expect("idle")
    g.hit("maria", expect=None)
    m, end, _ = lines()
    if end != "opts" or len(pg.locator("#opts .opt").all_inner_texts()) != 3 or not ele()["on"] or abs(ele()["sync"] - 1) > .001:
        raise TestFailure(f"love3: an old save at the dawn — the question with three answers, sync 1 ({end}, {[x[1] for x in m]}, {pg.evaluate('() => [CYC.id(), S.scene, S.f.dawnDone, S.f.eleD, S.f.eleSl, S.f.prom, S.f.mk, JSON.stringify(S.f.dl||{})]')})")
    g.choose("«Χτες.»", expect=None)
    lines()
    sub = [x for x in allL if any(w in x[1].lower() for w in LOVE_BANNED)]
    if sub:
        raise TestFailure(f"love3: the subtext is broken — {sub}")
    print(f"  [love3] saves: eleSync/eleConf kept; old saves load (the dawn question asked again with three answers); {len(allL)} lines, subtext kept ({time.time() - t0:.0f}s)")


def qa_end_text(t):
    return _qa_text_rules("love3", t)


def run_love3(browser, base_url, page_path, label):
    b2 = browser.browser_type.launch(headless=True, args=AUDIO_FLAGS)
    try:
        return _run_simple(b2, base_url, page_path, label, "love3", check_love3)
    finally:
        b2.close()


def run_pex(browser, base_url, page_path, label):
    t0 = time.time()
    r = {"label": label, "path": "pex", "ok": False, "ending": None, "errors": []}
    pex, lines = pex_table(), pex_lines()
    bad, n = [], 0
    if set(pex) != {"maria", "nikos", "lef", "mark", "aris", "danai", "vla", "ele"} or any(len(lines[k]) < 20 for k in lines):
        bad.append(f"parse: speakers {sorted(pex)}, lines {[(k, len(v)) for k, v in lines.items()]}")
    for k, keys in pex.items():
        won = set()
        for t in lines.get(k, []):
            for i, (p, _) in enumerate(keys):
                if t.startswith(p):
                    won.add(i)
                    break
        for i, (p, x) in enumerate(keys):
            n += 1
            if i not in won:
                hit = any(t.startswith(p) for t in lines.get(k, []))
                bad.append(f"{k}: «{p}» ({x}) " + ("never wins (an earlier key takes its lines)" if hit else "matches no line"))
    # the strongest beats keep their faces (a sample: a rewrite must re-point the key, not drop it)
    must = [("nikos", "Εγώ την έβγαλα", "grief"), ("nikos", "Μην πλησιάζεις", "fear"), ("maria", "Άρη! Άρη, ο μικρός", "fear"),
            ("lef", "Ο σάκος μου! Μα", "fear"), ("lef", "Τα λεφτά της μικρής… Όλα", "relief"), ("mark", "Δεν τον έβαλα", "anger"),
            ("maria", "Κανείς δεν ξεπλένεται", "relief"), ("nikos", "Ξέχασες το κατώφλι", "relief")]
    for k, p, x in must:
        ln = [t for t in lines[k] if t.startswith(p)]
        got = next((e for q, e in pex[k] if ln and ln[0].startswith(q)), None)
        if not ln or got != x:
            bad.append(f"{k}: the line «{p}…» should look {x} (got {got}, line found: {bool(ln)})")
    if bad:
        r["fail"] = "TestFailure: PEX: " + "; ".join(bad)
    else:
        r["ok"] = True
        print(f"  [pex] {n} expression keys, each the first match of a line of its speaker ({sum(len(v) for v in lines.values())} lines)")
    r["secs"] = round(time.time() - t0, 1)
    return r


# --- Ζ11α: Π0α — Aris's room in Ermoupoli and the harbour master's call (--only intro) -----------------------------------------
INTRO_DLG_JS = """() => ({st: document.querySelector('#dlg').dataset.st, key: DLC ? DLC.key : null, kind: DLC ? DLC.kind : null,
  who: document.querySelector('#who').textContent, txt: document.querySelector('#txt').textContent, pend: [...PEND.keys()],
  opts: [...document.querySelectorAll('#opts .opt')].map(b => b.textContent), sub: document.querySelector('#sub').classList.contains('on')})"""
INTRO_LUM_JS = """() => { const c = document.getElementById('cv'), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data;
  let s = 0, n = 0; for (let i = 0; i < d.length; i += 4 * 37) { s += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; n++; } return s / n; }"""
INTRO_STATE_JS = """() => ({sc: S.scene, cyc: __FAROS_CYC(), t: S.t, clk: document.querySelector('#clk').textContent, goal: goal(),
  f: JSON.parse(JSON.stringify(S.f)), inv: S.inv.slice(), notes: S.notes.slice()})"""


def check_intro(g, touch=False):
    """Ζ11α (docs/SCENARIO.md §3.0 Π0α): a new night WITHOUT the skip begins in Aris's room (scene `home`, phase 0.Π0, sub 'a'), the
    corner clock fixed at 00:40 (the night's clock does not run, no deadline); the two lines of the opening (a tap hurries them), the note
    on how to play once (#hint0); the window and the alarm clock (hWin, hAlarm); the lamp put out (hLamp — the frame really darker); the
    phone rings by itself 3″ later (a stumble of the pulse, the screen's light and the square on the ceiling: RND.glow); the call runs
    by itself over the phone, the portrait «Βλάχου»; walked away from in the middle it vanishes and the phone's touch brings it back after
    her «↩»; «Μπορείς να πας;» waits (no timer); walked away from it, the door refuses («Πρώτα να της απαντήσω.») and the question comes
    back by itself with its ↺ after 15″; the answer; the door without the uniform; the uniform, the VHF (on the belt: never in the
    satchel); the door → «Κλειδώνεις πίσω σου.», the card at 01:25 → Π1 at 02:10 with vla0/vlaQ/uniform/vhf, the 00:40 note, and no
    second note on how to play. A save in the room loads back into the room. At 390×844 (touch): the dark room, the call, the question,
    the three answers, ?intro=0 and skipIntro(). Shots intro-*-1280.png / -390.png."""
    pg = g.page
    tag = "390" if touch else "1280"
    cdp = g.ctx.new_cdp_session(pg) if touch else None
    pg.evaluate("() => { window.__FAROS_INTRO = 1; window.__FAROS_HOLD = 0; }")   # no skip here; the real timing

    def st():
        return pg.evaluate(INTRO_DLG_JS)

    def S_():
        return pg.evaluate(INTRO_STATE_JS)

    def wait_txt(part, ms, why):
        """wait until the line on screen holds `part` (lines run by themselves)"""
        for _ in range(ms // 100):
            if part in (st().get("txt") or ""):
                return
            pg.wait_for_timeout(100)
        raise TestFailure(f"intro ({tag}): {why}: {st()}")

    def press_at(x, y):
        if touch:
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": 1}]})
            pg.wait_for_timeout(50)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            pg.wait_for_timeout(450)
        else:
            pg.mouse.click(x, y)
            pg.wait_for_timeout(60)

    def hs(hid):
        b = pg.locator(f'#hs [data-h="{hid}"]').bounding_box()
        if not b:
            raise TestFailure(f"intro: hotspot {hid} not on screen")
        press_at(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)

    def ground(x, y):
        p = pg.evaluate(FREE_GROUND_JS, [x, y])
        cx, cy = pg.evaluate(SVG_TO_CLIENT_JS, p)
        press_at(cx, cy)

    def hurry():
        if pg.evaluate("() => document.querySelector('#sub').classList.contains('on')"):
            b = pg.locator("#sub").bounding_box()
            if b:
                press_at(b["x"] + 8, b["y"] + 6)
                return
        b = pg.locator("#dlg").bounding_box()
        press_at(b["x"] + 6, b["y"] + 6)

    def quiet(limit=60, why=""):
        """hurry the talk on screen until nothing is said (a question stops it: returns 'ask')"""
        for _ in range(limit):
            s = st()
            if s["kind"] is None:
                return "idle"
            if s["kind"] == "ask":
                return "ask"
            hurry()
        raise TestFailure(f"intro ({tag}): the talk never ended {why}: {st()}")

    def shot(name):
        SHOTS.mkdir(exist_ok=True)
        pg.wait_for_timeout(250)
        pg.screenshot(path=str(SHOTS / f"intro-{name}-{tag}.png"))

    def wait(js, ms=STEP_TIMEOUT, why=""):
        try:
            pg.wait_for_function(js, timeout=ms)
        except Exception:
            raise TestFailure(f"intro ({tag}): {why or js} — {st()} {S_()['f']}")

    # 1. the new night begins at home, 00:40, the clock standing
    pg.click("#bNew") if not touch else pg.locator("#bNew").tap()
    pg.wait_for_selector("#start", state="hidden")
    s = S_()
    c = s["cyc"]
    if s["sc"] != "home" or c["id"] != "0.Π0" or c["c"] != 0 or c["ph"] != "Π0" or c["sub"] != "a" or c["rate"] != 0 or c["deadline"] or c["whispers"]:
        raise TestFailure(f"intro ({tag}): a new night should begin at home in 0.Π0 (sub a, rate 0, no deadline): {s['sc']} {c}")
    if s["t"] != 40 or s["clk"] != "00:40":
        raise TestFailure(f"intro ({tag}): the corner should show 00:40 with no deadline: t={s['t']} clk={s['clk']!r}")
    if s["goal"] != "Να σβήσω τη λάμπα και να κοιμηθώ. Αύριο, βάρδια στις οχτώ.":
        raise TestFailure(f"intro ({tag}): goal {s['goal']!r}")
    wait("() => RND.ready()", why="the room never painted")
    g.check_canvas()
    d = st()
    if d["kind"] != "say" or d["key"] is not None or "Ερμούπολη" not in d["txt"]:
        raise TestFailure(f"intro ({tag}): the opening's first line: {d}")
    quiet(why="(the opening)")
    wait("() => S.f.hint0 === 1 && document.querySelector('#hint0.on')", 4000, "the note on how to play never showed")
    hint = pg.evaluate("() => document.querySelector('#hint0').textContent")
    if "περιμένουν εσένα" not in hint:
        raise TestFailure(f"intro ({tag}): the note on how to play: {hint!r}")
    if not touch:
        shot("home")
        # a save in the room loads back into the room (and the clock stays at 00:40)
        pg.evaluate("() => resume(JSON.parse(localStorage.getItem(KEY)))")
        s = S_()
        if s["sc"] != "home" or s["cyc"]["id"] != "0.Π0" or s["clk"] != "00:40":
            raise TestFailure(f"intro: a save at home should load at home at 00:40: {s['sc']} {s['cyc']['id']} {s['clk']!r}")
        pg.wait_for_timeout(300)

    # 2. the small acts: the window, the alarm clock (the clock does not move)
    if not touch:
        hs("window")
        wait("() => DLC && DLC.key === 'home:window'", why="the window said nothing")
        quiet(why="(the window)")
        hs("alarm")
        wait("() => S.f.hAlarm === 1", why="the alarm clock")
        quiet(why="(the alarm clock)")
        s = S_()
        if not s["f"].get("hWin") or s["t"] != 40 or s["clk"] != "00:40" or s["f"].get("vlaRing"):
            raise TestFailure(f"intro: after the window and the clock: hWin={s['f'].get('hWin')} t={s['t']} clk={s['clk']!r} ring={s['f'].get('vlaRing')}")
    lum0 = pg.evaluate(INTRO_LUM_JS)
    stum0 = pg.evaluate("() => SND.pulse.state().stumbles")
    # 3. the lamp out: the room darker; then the phone rings (3″)
    hs("lamp")
    wait("() => S.f.hLamp === 1 && S.f.hDark === 1", why="the lamp never went out")
    wait("() => RND.ready()")
    pg.wait_for_timeout(500)
    lum1 = pg.evaluate(INTRO_LUM_JS)
    if not lum1 < lum0 * .8:
        raise TestFailure(f"intro ({tag}): the room should be darker with the lamp out: {lum0:.1f} → {lum1:.1f}")
    quiet(why="(the lamp)")
    shot("dark")
    wait("() => S.f.vlaRing === 1", 12000, "the phone never rang after the lamp")
    pg.wait_for_timeout(400)
    gl = pg.evaluate("() => RND.glow()")
    if gl["n"] < 3:
        raise TestFailure(f"intro ({tag}): in the dark the phone should light its screen and the ceiling: {gl}")
    if pg.evaluate("() => SND.pulse.state().stumbles") <= stum0:
        raise TestFailure(f"intro ({tag}): the ring should make the pulse stumble (rhythm, not level)")
    d = st()
    if "άσπρο τετράγωνο" not in d["txt"]:
        raise TestFailure(f"intro ({tag}): the ring in the dark: {d}")
    shot("ring")
    for _ in range(40):
        if st()["key"] == "home:phone":
            break
        hurry()
    wait("() => DLC && DLC.key === 'home:phone' && S.f.vlaOn === 1", why="the call never began")
    d = st()
    if d["who"] != "Βλάχου" or "Λοιπόν. Άρη, η Βλάχου" not in d["txt"]:
        raise TestFailure(f"intro ({tag}): the call's first line: {d}")
    if not pg.evaluate("() => !!document.querySelector('#pt svg, #pt img, #pt canvas') || document.querySelector('#pt').innerHTML.length > 50"):
        raise TestFailure(f"intro ({tag}): no portrait for the harbour master")
    if not touch:
        shot("call")
        # 4. the call runs by itself (no click): a line moves on within its time
        t0 = pg.evaluate("() => DLC.cur")
        pg.wait_for_timeout(5200)
        if pg.evaluate("() => DLC ? DLC.cur : -1") <= t0:
            raise TestFailure(f"intro: the call should run by itself: {st()}")
        # walk away in the middle: it vanishes at once; the phone's touch brings it back after her «↩»
        ground(560, 470)
        d = st()
        if d["kind"] is not None or "home:phone" not in d["pend"]:
            raise TestFailure(f"intro: a click on the ground should cut the call and keep the rest: {d}")
        pg.wait_for_timeout(1500)
        hs("phone")
        wait("() => DLC && DLC.key === 'home:phone'", why="the phone's touch did not bring the call back")
        d = st()
        if "Μ' ακούς" not in d["txt"]:
            raise TestFailure(f"intro: the call should come back with her «↩» line: {d}")
    # 5. the question waits
    if quiet(80, "(the call)") != "ask":
        raise TestFailure(f"intro ({tag}): the call should end in her question: {st()}")
    d = st()
    if d["txt"] != "Μπορείς να πας;" or len(d["opts"]) != 3:
        raise TestFailure(f"intro ({tag}): the question: {d}")
    note = pg.evaluate("() => S.notes.find(n => n.startsWith('00:40 — Η Βλάχου')) || ''")
    if "03:40" not in note or "«καμία βλάβη»" not in note:
        raise TestFailure(f"intro ({tag}): the 00:40 note: {note!r}")
    pg.wait_for_timeout(5000)
    d = st()
    if d["kind"] != "ask" or S_()["f"].get("vlaQ"):
        raise TestFailure(f"intro ({tag}): the question should wait (no timer, no answer given): {d}")
    shot("ask")
    if touch:
        # the three answers (a real choice: go / only with a written order / no; vlaQ)
        for i, (want, reply) in enumerate([("go", "Ευχαριστώ, Άρη."), ("order", "Αν το θέλεις έτσι"), ("no", "Θα τον ξυπνήσω")]):
            if i:
                pg.evaluate("() => { delete S.f.vlaQ; dlReset(); busy = false; idle(); vlaAsk(); }")
                wait("() => DLC && DLC.kind === 'ask'")
            b = pg.locator("#opts .opt").nth(i).bounding_box()
            press_at(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
            wait(f"() => S.f.vlaQ === '{want}'", 4000, f"answer {i + 1}")
            wait_txt(reply, 12000, f"the reply to answer {i + 1}")
        quiet(why="(her last lines)")
        if not S_()["f"].get("vla0"):
            raise TestFailure("intro (390): vla0 after the call")
        # ?intro=0 and skipIntro() give the night that began at the quay
        pg.goto(g.base.scheme + "://" + g.base.netloc + "/index.html?intro=0")
        pg.wait_for_selector("#start.show")
        pg.evaluate("() => { window.__FAROS_INTRO = 1; }")
        pg.locator("#bNew").tap()
        pg.wait_for_selector("#start", state="hidden")
        s = S_()
        if s["sc"] != "harbor" or s["cyc"]["id"] != "0.Π" or s["t"] != 130:
            raise TestFailure(f"intro (390): ?intro=0 should start at the quay: {s['sc']} {s['cyc']['id']} {s['t']}")
        pg.evaluate("() => skipIntro()")
        s = S_()
        if s["sc"] != "harbor" or s["cyc"]["id"] != "0.Π" or s["f"] != {"elePenM": 1}:
            raise TestFailure(f"intro (390): skipIntro() should give today's new night: {s['sc']} {s['cyc']['id']} {s['f']}")
        return
    # 6. walked away from the question: the door refuses; the question comes back by itself with its ↺ after 15″
    ground(250, 476)
    d = st()
    if d["kind"] is not None or "home:phone" not in d["pend"]:
        raise TestFailure(f"intro: walking away should set the question aside: {d}")
    pg.wait_for_timeout(800)
    hs("door")
    wait("() => DLC && DLC.key === 'home:door'", why="the door said nothing")
    if st()["txt"] != "Πρώτα να της απαντήσω.":
        raise TestFailure(f"intro: the door with the question open: {st()}")
    quiet(why="(the door)")
    wait("() => !moving")
    wait("() => DLC && DLC.kind === 'ask' && DLC.key === 'home:phone'", 22000, "the question never came back by itself (15″)")
    d = st()
    if d["txt"] != "Άρη; Είσαι ακόμα εκεί; Χρειάζομαι μια απάντηση. Μπορείς να πας;" or len(d["opts"]) != 3:
        raise TestFailure(f"intro: the ↺: {d}")
    pg.locator("#opts .opt").nth(2).click()   # «Όχι. Πάρτε τον Παύλο» — the refusal, and its way back
    wait("() => S.f.vlaQ === 'no'", 4000, "the answer")
    wait_txt("Θα τον ξυπνήσω", 12000, "her reply to the «no»")
    if S_()["goal"] != "Να κοιμηθώ. Ο Παύλος θα πάει.":
        raise TestFailure(f"intro: the goal after the «no»: {S_()['goal']!r}")
    quiet(why="(her last lines)")
    s = S_()
    if not s["f"].get("vla0"):
        raise TestFailure(f"intro: vla0 after the call: {s['f']}")
    hs("door")
    wait("() => DLC && DLC.key === 'home:door'")
    if st()["txt"] != "Είπα όχι. Ύπνος.":
        raise TestFailure(f"intro: the door after the «no»: {st()}")
    quiet()
    wait("() => S.f.pavSms === 1", 40000, "Παύλος' message never came (20″ after the «no»)")
    wait_txt("Παύλος: Ξεκινάω", 8000, "the message on screen")
    quiet(why="(the message)")
    if not S_()["goal"].startswith("Ο Παύλος ξεκίνησε"):
        raise TestFailure(f"intro: the goal after the message: {S_()['goal']!r}")
    hs("phone")
    wait("() => S.f.vlaBack === 1", 6000, "he never called her back")
    wait_txt("γυρίσει στο μωρό του", 12000, "his call back")
    if S_()["goal"] != "Στην αποβάθρα στη μιάμιση. Πρώτα η στολή και ο ασύρματος.":
        raise TestFailure(f"intro: the goal after the call back: {S_()['goal']!r}")
    quiet(why="(her last lines, again)")
    # 7. the door without the uniform; the uniform; the door without the VHF; the VHF (on the belt, not in the satchel)
    hs("door")
    wait("() => DLC && DLC.key === 'home:door'")
    if st()["txt"] != "Με τις παντόφλες; Πρώτα η στολή.":
        raise TestFailure(f"intro: the door without the uniform: {st()}")
    quiet()
    hs("uniform")
    wait("() => S.f.uniform === 1", why="the uniform")
    quiet()
    hs("door")
    wait("() => DLC && DLC.key === 'home:door'")
    if st()["txt"] != "Κι ο ασύρματος. Χωρίς αυτόν, στη θάλασσα είμαι κουφός.":
        raise TestFailure(f"intro: the door without the VHF: {st()}")
    quiet()
    hs("radio")
    wait("() => S.f.vhf === 1", why="the VHF")
    if "Κανάλι 16" not in st()["txt"] or S_()["inv"]:
        raise TestFailure(f"intro: the VHF goes on the belt, never in the satchel: {st()} inv={S_()['inv']}")
    quiet()
    # 8. the door: «Κλειδώνεις πίσω σου.», the card at 01:25, then Π1 at 02:10
    hs("door")
    wait("() => S.f.homeOut === 1", why="the door never opened")
    wait("() => document.querySelector('#tcard.on')", 12000, "the card never showed")
    card = pg.evaluate("() => document.querySelector('#tcard').textContent")
    if "01:25" not in card or "Μία και είκοσι πέντε" not in card or pg.evaluate("() => document.querySelector('#clk').textContent") != "01:25":
        raise TestFailure(f"intro: the card: {card!r}")
    shot("card")
    b = pg.locator("#tcard").bounding_box()
    press_at(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)   # a tap hurries it
    wait("() => S.scene === 'harbor' && __FAROS_CYC().id === '0.Π'", 8000, "the bridge to Π1")
    s = S_()
    f = s["f"]
    want = {"vla0": 1, "vlaQ": "no", "vlaBack": 1, "pavSms": 1, "uniform": 1, "vhf": 1, "hLamp": 1, "hWin": 1, "hAlarm": 1, "hint0": 1, "elePenM": 1}
    bad = {k: f.get(k) for k, v in want.items() if f.get(k) != v}
    if bad or s["t"] != 130 or "02:10" not in s["clk"] or "επόμενο σκάφος 03:40" not in s["clk"] or s["inv"]:
        raise TestFailure(f"intro: Π1 after the house: bad={bad} t={s['t']} clk={s['clk']!r} inv={s['inv']}")
    if not any(n.startswith("00:40 — Η Βλάχου") for n in s["notes"]):
        raise TestFailure(f"intro: the 00:40 note should stay in the notes: {s['notes']}")
    lines = pg.evaluate("() => DLC && DLC.lines ? DLC.lines.map(l => l[1]) : []")
    if not lines or "Νησί Αλκυόνη" not in lines[0] or any("Πάτα για να περπατήσεις" in l for l in lines):
        raise TestFailure(f"intro: Π1's opening (without a second note on how to play): {lines}")
    # the clock runs again from 02:10 on (a walk between places is 3 minutes)
    pg.evaluate("() => { dlReset(); busy = false; idle(); tick(1); }")
    if pg.evaluate("() => S.t") != 131:
        raise TestFailure(f"intro: the night's clock should run from 02:10 on: {pg.evaluate('() => S.t')}")
    print(f"  [intro] home → lamp → ring → call (away ↩, away ↺ 15″) → «no» → Παύλος' message → call back → uniform, VHF → card 01:25 → Π1 02:10; lum {lum0:.0f}→{lum1:.0f}; glow {gl}")


def run_intro(browser, base_url, page_path, label):
    r = _run_simple(browser, base_url, page_path, label, "intro", check_intro)
    if r["ok"]:
        t = _run_simple(browser, base_url, page_path, label, "intro", lambda g: check_intro(g, touch=True), ctx_opts=TOUCH_CTX)
        r["ok"] = t["ok"]
        r["errors"] = r["errors"] + t["errors"]
        if t.get("fail"):
            r["fail"] = "390: " + t["fail"]
        r["secs"] = round(r["secs"] + t["secs"], 1)
    return r


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--paths", default="clean,dark,late", help="comma list of: " + ",".join(PATHS))
    ap.add_argument("--orig", action="store_true", help="also replay against orig/index.html and compare")
    ap.add_argument("--headed", action="store_true")
    ap.add_argument("--no-nav", action="store_true", help="skip the walk-mesh check (check_nav)")
    ap.add_argument("--only", default="", help="debug: run only these checks (comma list, e.g. rig) and no story paths; --only paths runs only the story paths")
    args = ap.parse_args()
    names = [p.strip() for p in args.paths.split(",") if p.strip()]
    only = [p.strip() for p in args.only.split(",") if p.strip()]
    for n in names:
        if n not in PATHS:
            ap.error(f"unknown path {n}")
    # Κριτής #81: «--only clean,dark» means those story paths (it used to run nothing and print PASS)
    po = [o for o in only if o in PATHS]
    if po:
        names = po
        only = [o for o in only if o not in PATHS] or ["paths"]
        if "paths" not in only:
            only.append("paths")

    srv, port = start_server()
    base = f"http://127.0.0.1:{port}/"
    results = []
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=not args.headed)
            checks = [("pex", run_pex), ("nav", run_nav), ("cursor", run_cursor), ("touch", run_touch), ("satchel", run_satchel),
                      ("closeup", run_closeup), ("harbor", run_harbor), ("cape", run_cape), ("interior", run_interior), ("store", run_store),
                      ("lamp", run_lamp), ("argostalk", run_argos_talk), ("vault", run_vault),
                      ("beach", run_beach), ("cave", run_cave), ("rig", run_rig), ("npc", run_npc),
                      ("gl", run_gl), ("light", run_light), ("nogl", run_nogl), ("atmo", run_atmo),
                      ("title", run_title), ("endings", run_endings), ("epilogue", run_epilogue), ("omens", run_omens), ("puzzles", run_puzzles), ("audio", run_audio),
                      ("ambience", run_ambience), ("foley", run_foley), ("argos", run_argos),
                      ("music", run_music), ("menu", run_menu), ("a11y", run_a11y), ("perf", run_perf), ("qa", run_qa), ("tension", run_tension),
                      ("walkaway", run_walkaway), ("loudness", run_loudness), ("cycles", run_cycles), ("k1", run_k1), ("k2", run_k2), ("k3", run_k3), ("k4", run_k4), ("cafe", run_cafe), ("rocks", run_rocks), ("combine", run_combine), ("women", run_women), ("eleni", run_eleni), ("z10", run_z10), ("love1", run_love1), ("love2", run_love2), ("love3", run_love3), ("intro", run_intro)]
            for cname, fn in checks:
                if (only and cname not in only) or (cname == "nav" and args.no_nav):
                    continue
                results.append(fn(browser, base, "index.html", "split"))
            if only and "paths" not in only:   # --only paths: no checks, just the story paths (--paths)
                names = []
            for n in names:
                results.append(run_path(browser, base, "index.html", "split", n, shots=True))
            if args.orig:
                if not (ROOT / "orig" / "index.html").exists():
                    print("--orig: orig/index.html not found, skipping comparison")
                else:
                    for n in names:
                        results.append(run_path(browser, base, "orig/index.html", "orig", n, shots=False))
            browser.close()
    finally:
        srv.shutdown()
        srv.server_close()

    failed = False
    print("\n=== Playthrough summary ===")
    for r in results:
        title = r["ending"]["title"] if r["ending"] else "-"
        status = "PASS" if r["ok"] and not r["errors"] else "FAIL"
        failed |= status == "FAIL"
        print(f"[{status}] {r['label']:5} {r['path']:5} -> {title!r:28} errors={len(r['errors'])} ({r['secs']}s)")
        if r.get("glx"):
            print(f"        GLX.quality={r['glx']['q']} GLX.auto={r['glx']['auto'] or '-'}")
        if r.get("fail"):
            print(f"        {r['fail']}")
        for e in r["errors"]:
            print(f"        {e}")
    if args.orig:
        by = {(r["label"], r["path"]): r for r in results}
        for n in names:
            a, b = by.get(("split", n)), by.get(("orig", n))
            if not (a and b and a["ending"] and b["ending"]):
                continue
            keys = ["title", "verdict", "decisions", "after", "lesson", "bars"]
            diff = [k for k in keys if a["ending"][k] != b["ending"][k]]
            if a["ending"]["reckoning"] != b["ending"]["reckoning"]:
                diff.append("reckoning")
            if diff:
                failed = True
                print(f"[FAIL] orig vs split differ on path {n}: {diff}")
            else:
                print(f"[PASS] orig vs split identical on path {n} (title, verdict, decisions, aftermath, lesson, bars, reckoning)")
    for r in results:
        if r["label"] == "split" and r["ending"]:
            print(f"\n--- {r['path']}: «{r['ending']['title']}» — Οι αποφάσεις σου:")
            for d in r["ending"]["decisions"]:
                print(f"   · {d}")
    print(f"\nScreenshots: {SHOTS}")
    print("RESULT:", "FAIL" if failed else "PASS")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
