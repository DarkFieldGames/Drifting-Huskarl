-- LÖVE 0.7 inferred the audio source type; stream the original long music track.
local newSource = love.audio.newSource
function love.audio.newSource(file, kind)
  return newSource(file, kind or 'stream')
end

-- Original colors and transparency use bytes, rather than LÖVE 11's 0–1 range.
local setColor = love.graphics.setColor
function love.graphics.setColor(r, g, b, a)
  return setColor(r / 255, g / 255, b / 255, (a or 255) / 255)
end
