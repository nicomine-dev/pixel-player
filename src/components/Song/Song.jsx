import { useState, useRef, useEffect } from "react";
import Gabe from "../../assets/Gaben.png";
import "./styles/song-styles.css";
import { SONGS } from "../../constants/SONGS";

const WaveText = ({ text }) => (
  <>
    {text.split("").map((char, i) => (
      <span
        key={i}
        className="wave-char"
        style={{ animationDelay: `${i * 0.07}s` }}
      >
        {char === " " ? "\u00A0" : char}
      </span>
    ))}
  </>
);

const SURPRISE_TERMS = [
  "arctic monkeys", "tame impala", "kendrick lamar", "daft punk",
  "radiohead", "the strokes", "fleetwood mac", "david bowie",
  "nirvana", "the beatles", "frank ocean", "amy winehouse",
  "lcd soundsystem", "talking heads", "bjork", "outkast",
  "massive attack", "portishead", "aphex twin", "boards of canada",
  "pixies", "sonic youth", "velvet underground", "joy division",
  "the cure", "depeche mode", "new order", "bauhaus",
  "king krule", "black midi", "james blake", "bon iver",
];

export const Song = () => {
  const [songs, setSongs] = useState(SONGS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState(SONGS[0]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  const searchSong = useRef(0);
  const audioRef = useRef(null);

  const searchITunes = async (query) => {
    if (!query.trim()) return;
    setIsSearching(true);
    setSearchError(null);

    try {
      const res = await fetch(
        `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=12`
      );
      const data = await res.json();

      const results = (data.data ?? [])
        .filter((r) => r.preview)
        .map((r, i) => ({
          id: i,
          name: r.title,
          autor: r.artist.name,
          src: r.preview,
          duration: r.duration,
          artwork: r.album.cover_xl,
        }));

      if (results.length === 0) {
        setSearchError("NO RESULTS FOUND");
        return;
      }

      setSongs(results);
      searchSong.current = 0;
      setCurrentSong(results[0]);
    } catch {
      setSearchError("CONNECTION ERROR");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    searchITunes(searchQuery);
  };

  const handleSurprise = () => {
    const term = SURPRISE_TERMS[Math.floor(Math.random() * SURPRISE_TERMS.length)];
    setSearchQuery(term);
    searchITunes(term);
  };

  const handleChangeNextSong = () => {
    if (searchSong.current === songs.length - 1) {
      searchSong.current = 0;
      return setCurrentSong(songs[0]);
    }
    searchSong.current = searchSong.current + 1;
    setCurrentSong(songs[searchSong.current]);
  };

  const handleChangePrevSong = () => {
    if (searchSong.current === 0) {
      searchSong.current = songs.length - 1;
      return setCurrentSong(songs[songs.length - 1]);
    }
    searchSong.current = searchSong.current - 1;
    setCurrentSong(songs[searchSong.current]);
  };

  const handleSeek = (e) => {
    audioRef.current.currentTime = e.target.value;
    setCurrentTime(Number(e.target.value));
  };

  const handlePlay = () => {
    audioRef.current.play();
    setIsPlaying(true);
  };

  const handlePause = () => {
    audioRef.current.pause();
    setIsPlaying(false);
  };

  const handleActionAudio = () => {
    isPlaying ? handlePause() : handlePlay();
  };

  const handleSelectSong = (song, index) => {
    searchSong.current = index;
    setCurrentSong(song);
    setCurrentTime(0);
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds === 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Time updater
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        if (audioRef.current) {
          setCurrentTime(audioRef.current.currentTime);
        }
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // When song changes
  useEffect(() => {
    setDuration(currentSong.duration);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.load();
      audioRef.current.play();
      setIsPlaying(true);
    }
  }, [currentSong]);

  const artworkSrc = currentSong.artwork || Gabe;

  return (
    <div className="audio-container">
      {/* Header */}
      <div className="player-header">
        <span className="player-header-title">★ PIXEL PLAYER ★</span>
        <div className="player-header-dots">
          <div className="header-dot"></div>
          <div className="header-dot"></div>
          <div className="header-dot"></div>
        </div>
      </div>

      {/* Search Bar */}
      <form className="search-bar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          className="search-input"
          placeholder="SEARCH SONGS..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button type="submit" className="search-btn" disabled={isSearching}>
          {isSearching ? (
            <span className="search-loading">...</span>
          ) : (
            <span className="material-symbols-outlined">search</span>
          )}
        </button>
      </form>

      <button
        className="surprise-btn"
        onClick={handleSurprise}
        disabled={isSearching}
        type="button"
      >
        ★ SURPRISE ME ★
      </button>

      {searchError && <div className="search-error">{searchError}</div>}

      <audio
        ref={audioRef}
        src={currentSong.src}
        onEnded={handleChangeNextSong}
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
      />

      {/* Float group: image + info panel move together */}
      <div className="float-group">
        <div className="album-art-wrapper">
          <img src={artworkSrc} className="song-image" alt={currentSong.name} />
        </div>

        <div className="info-panel">
          <p className="song-name"><WaveText text={currentSong.name} /></p>
          <p className="artist-name"><WaveText text={currentSong.autor} /></p>
        </div>
      </div>

      {/* Controls */}
      <div className="controls-section">
        <input
          type="range"
          min={0}
          max={duration || currentSong.duration}
          value={currentTime}
          onChange={handleSeek}
          className="progress-bar"
        />
        <div className="timer">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration || currentSong.duration)}</span>
        </div>

        <div className="pixel-divider"></div>

        <div className="button-container">
          <button
            className="material-symbols-outlined"
            onClick={handleChangePrevSong}
            title="Previous"
          >
            skip_previous
          </button>
          <button
            className="material-symbols-outlined play-btn"
            onClick={handleActionAudio}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? "pause" : "play_arrow"}
          </button>
          <button
            className="material-symbols-outlined"
            onClick={handleChangeNextSong}
            title="Next"
          >
            skip_next
          </button>
        </div>
      </div>

      {/* Playlist */}
      <div className="playlist-section">
        <div className="playlist-header">
          PLAYLIST <span className="playlist-count">({songs.length})</span>
        </div>
        <div className="playlist-scroll">
          {songs.map((song, index) => (
            <div
              key={song.id}
              className={`playlist-item ${currentSong.id === song.id ? "active" : ""}`}
              onClick={() => handleSelectSong(song, index)}
            >
              <span className="playlist-item-number">
                {currentSong.id === song.id ? "▶" : index + 1}
              </span>
              <div className="playlist-item-info">
                <div className="playlist-item-name">{song.name}</div>
                <div className="playlist-item-artist">{song.autor}</div>
              </div>
              <span className="playlist-item-duration">
                {formatTime(song.duration)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
