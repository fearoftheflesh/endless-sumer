-- Endless Summer (AURJ), original or English BPS. DeSmuME Lua 5.1.
local captions = {
  [1] = {"Lum: Darling!", 75}, -- STRM_01_A
  [2] = {"Lum: Darling!", 75}, -- STRM_01_B
  [3] = {"Lum: Darling!", 75}, -- STRM_01_C
  [4] = {"Lum: Darling!", 75}, -- STRM_02_A
  [5] = {"Lum: Darling!", 81}, -- STRM_02_B
  [6] = {"Lum: Darling!", 75}, -- STRM_02_C
  [7] = {"Lum: Darling!", 75}, -- STRM_03_A
  [8] = {"Lum: Who?", 75}, -- STRM_03_B
  [9] = {"Lum: Darling!", 75}, -- STRM_03_C
  [10] = {"Lum: Darling!", 93}, -- STRM_04_A
  [11] = {"Lum: Darling!", 81}, -- STRM_04_B
  [12] = {"Lum: Darling!", 90}, -- STRM_04_C
  [13] = {"Lum: Darling!", 75}, -- STRM_04_D
  [14] = {"Lum: Darling!", 110}, -- STRM_05_A
  [15] = {"Lum: Darling!", 86}, -- STRM_05_B
  [16] = {"Lum: Darling!", 110}, -- STRM_05_C
  [17] = {"Lum: Cut it out already!", 149}, -- STRM_06_A
  [18] = {"Lum: Cut it out already!", 111}, -- STRM_06_B
  [19] = {"Lum: Cut it out already!", 130}, -- STRM_06_C
  [20] = {"Lum: Take that!", 75}, -- STRM_07_A
  [21] = {"Lum: Take that!", 86}, -- STRM_07_B
  [22] = {"Lum: Take that!", 125}, -- STRM_07_C
  [23] = {"Lum: Divine punishment!", 75}, -- STRM_08_A
  [24] = {"Lum: Divine punishment!", 77}, -- STRM_08_B
  [25] = {"Lum: Divine punishment!", 98}, -- STRM_08_C
  [26] = {"Lum: What are you doing?!", 78}, -- STRM_09_A
  [27] = {"Lum: What are you doing?!", 76}, -- STRM_09_B
  [28] = {"Lum: What are you doing?!", 81}, -- STRM_09_C
  [29] = {"Lum: Cha!", 75}, -- STRM_10_A
  [30] = {"Lum: Cha!", 75}, -- STRM_10_B
  [31] = {"Lum: Cha!", 75}, -- STRM_10_C
  [32] = {"Lum: Cha-cha-chaaa!", 77}, -- STRM_11_A
  [33] = {"Lum: Cha-cha-chaaa!", 143}, -- STRM_11_B
  [34] = {"Lum: Cha-cha-chaaa!", 121}, -- STRM_11_C
  [35] = {"Lum: Yeah!", 75}, -- STRM_12_A
  [36] = {"Lum: Yeah!", 75}, -- STRM_12_B
  [37] = {"Lum: Yeah!", 75}, -- STRM_12_C
  [38] = {"Lum: Hmm.", 83}, -- STRM_13_A
  [39] = {"Lum: Hmm.", 75}, -- STRM_13_B
  [40] = {"Lum: Hmm...", 86}, -- STRM_13_C
  [41] = {"Lum: So what?", 75}, -- STRM_14_A
  [42] = {"Lum: So what?", 96}, -- STRM_14_B
  [43] = {"Lum: So what?", 110}, -- STRM_14_C
  [44] = {"Lum: Woo-hoo!", 75}, -- STRM_15_A
  [45] = {"Lum: Woo-hoo!", 82}, -- STRM_15_B
  [46] = {"Lum: Woo-hoo!", 90}, -- STRM_15_C
  [47] = {"Lum: La-la, la-la, la-la-laa!", 152}, -- STRM_16_A
  [48] = {"Lum: La-la, la-la, la-la-laa!", 96}, -- STRM_16_B
  [49] = {"Lum: La-la, la-la, la-la-laa!", 166}, -- STRM_16_C
  [50] = {"Lum: Start from the beginning!", 86}, -- STRM_17_A
  [51] = {"Lum: Start from the beginning!", 82}, -- STRM_17_B
  [52] = {"Lum: Start from the beginning!", 102}, -- STRM_17_C
  [53] = {"Lum: Pick up where you left off!", 75}, -- STRM_18_A
  [54] = {"Lum: Pick up where you left off!", 75}, -- STRM_18_B
  [55] = {"Lum: Pick up where you left off!", 75}, -- STRM_18_C
  [56] = {"Lum: Extras!", 75}, -- STRM_19_A
  [57] = {"Lum: Extras!", 77}, -- STRM_19_B
  [58] = {"Lum: Extras!", 104}, -- STRM_19_C
  [59] = {"Lum: Settings!", 109}, -- STRM_20_A
  [60] = {"Lum: Settings!", 83}, -- STRM_20_B
  [61] = {"Lum: Settings!", 76}, -- STRM_20_C
}
local active, frames
local function clear()
  active, frames = nil, 0
end
clear()
-- After the previous stream is stopped, R4 holds the new stream's ID.
memory.registerexec(0x02014AC4, 4, function()
  local cue = captions[memory.getregister("arm9.r4")]
  if cue then active, frames = cue[1], cue[2] else clear() end
end)
memory.registerexec(0x02014A78, 4, clear)
emu.registerafter(function()
  if active then
    frames = frames - 1
    if frames <= 0 then clear() end
  end
end)
if savestate and savestate.registerload then savestate.registerload(clear) end
gui.register(function()
  if active then
    local width = #active * 6
    local x = math.floor((256 - width) / 2)
    gui.box(x - 4, 172, x + width + 3, 186, "#172036EB", "#DDDDEEFF")
    gui.text(x, 175, active, "white", "black")
  end
end)
