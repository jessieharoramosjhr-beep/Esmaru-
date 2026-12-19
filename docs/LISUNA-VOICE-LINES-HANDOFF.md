# Lisuna’s voice and subtitles

[S] Jessie confirmed Lisuna as the speaker of the 30 takes from claude/lisuna-keilan-voice-lines through 27d01f7. The original mono 44.1 kHz files, performance directions and English meanings are in game/audio/voice/lisuna. See CREDITS.md. The First Encounter & Aftermath screenplay, sections 02–05, establishes the mixed-language ambush and her private thoughts.

[G] In 055zzzj, HH.lisunaVoice handles the recordings separately from the island language lessons in 055zzz9. It keeps eight decoded buffers, cancels late playback and sends one source at a time to the game master. During the chapter, 055zzzc and 055zzzg call specific cues. Outside the chapter only the living, visible Lisuna within ten metres can react to a hit, a fight, flight, injury, restraint or a disliked neighbour. A player hit alone must never trigger her pain.

[G] The English reaction captions use the supplied meanings. Sounds, including the two takes labelled only soft and fearful, get descriptive captions. The four thoughts in 055zzzg show Keilan above English with a resting mouth. The new language brief records their exact wording. The checker recognized all 29 tokens without learning new words. That check does not establish grammar. “I gave him to the Pale” expresses her choice to return and push him. The thought subtitles and the eleven spoken turns prepared for ElevenLabs do not have matching recordings in this batch.

Run node tests/lisuna-reactions.cjs for routing, interruption and caption checks. Run SHOTS=thought node tests/first-encounter.cjs for the Xbox route, audio decoding and bilingual caption assertions. See CONTROLLER-FOLLOWUP.md for results.
