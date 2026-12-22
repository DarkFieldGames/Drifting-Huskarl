-- The original source remains intact in legacy/main.lua.
require("browser-compat")
require('legacy.main')

-- Mouse buttons changed from letters in 0.7 to numbers in modern LÖVE.
local mouseReleased = love.mousereleased
function love.mousereleased(x, y, button, ...)
  return mouseReleased(x, y, button == 1 and 'l' or button, ...)
end
