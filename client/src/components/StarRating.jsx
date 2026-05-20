export default function StarRating({ rating, onRate, size = 'md' }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className={`stars stars-${size}`}>
      {stars.map((s) => (
        <span
          key={s}
          className={s <= Math.round(rating) ? 'star filled' : 'star'}
          onClick={() => onRate && onRate(s)}
          style={{ cursor: onRate ? 'pointer' : 'default' }}
        >
          ★
        </span>
      ))}
    </div>
  );
}
