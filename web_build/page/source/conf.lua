-- LÖVE 0.7 called the window configuration "screen".
require('legacy.conf')
local original_conf = love.conf
function love.conf(t)
  t.screen = t.window
  original_conf(t)
  t.screen = nil
  t.version = '11.5'
  t.identity = 'drifting-huskarl-browser'
end
