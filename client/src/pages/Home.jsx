import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import HeroSlider from '../components/HeroSlider';
import GameCard from '../components/GameCard';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    api.get('/games').then((res) => {
      const all = res.data;
      // Featured: pick 4 specific high-profile games for slider
      const featuredTitles = ['Clair Obscur: Expedition 33', 'Elden Ring', 'Baldur\'s Gate 3', 'God of War'];
      const featuredGames = featuredTitles
        .map((t) => all.find((g) => g.title === t))
        .filter(Boolean);
      setFeatured(featuredGames.length >= 2 ? featuredGames : all.slice(0, 4));

      // Recent: last 6 by id
      setRecent([...all].sort((a, b) => b.id - a.id).slice(0, 6));
    });
  }, []);

  return (
    <div className="home">
      <HeroSlider games={featured} />

      <div className="home-section">
        <div className="section-header">
          <h2>Recently Added</h2>
          <Link to="/games" className="see-all">See all →</Link>
        </div>
        <div className="games-grid">
          {recent.map((game) => <GameCard key={game.id} game={game} />)}
        </div>
      </div>

      <div className="home-section cta-section">
        <h2>Share Your Take</h2>
        <p>Join thousands of gamers rating and reviewing their favorite titles.</p>
        <Link to="/register" className="btn-primary btn-lg">Get Started Free</Link>
      </div>
    </div>
  );
}
