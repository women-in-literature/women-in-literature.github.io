// Some browsers require a gesture before the first audible playback.
window.exhibitionAudio = function (control, sync) {
  const tracks = new Set()
  const retry = event => {
    if (control.contains(event.target)) return
    if (tracks.size) sync()
  }
  for (const type of ['click', 'keydown', 'pointerdown']) {
    document.addEventListener(type, retry, true)
  }
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('pageshow', sync)
  return function playTrack(track) {
    if (!track.paused && !tracks.has(track)) return
    tracks.add(track)
    track.play().then(() => tracks.delete(track)).catch(error => {
      if (error.name !== 'NotAllowedError') tracks.delete(track)
    })
  }
}

;(() => {
  const button = document.querySelector('[data-music]')
  if (!button) return
  const track = new Audio(button.dataset.music)
  document.body.append(track)
  track.loop = true
  track.volume = .28
  let enabled = true
  const play = exhibitionAudio(button, sync)
  function sync() {
    button.setAttribute('aria-pressed', String(enabled))
    button.title = button.ariaLabel = enabled ? '关闭音乐' : '开启音乐'
    if (enabled && !document.hidden) play(track)
    else track.pause()
  }
  button.onclick = () => {
    enabled = !enabled
    sync()
  }
  sync()
})()
