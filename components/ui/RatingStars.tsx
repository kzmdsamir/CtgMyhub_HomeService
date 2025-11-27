'use client';

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

export default function RatingStars({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = false,
}: RatingStarsProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };
  
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = maxRating - fullStars - (hasHalfStar ? 1 : 0);
  
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: fullStars }).map((_, i) => (
        <span key={`full-${i}`} className={`${sizeClasses[size]} text-gold-accent`}>
          ★
        </span>
      ))}
      {hasHalfStar && (
        <span className={`${sizeClasses[size]} text-gold-accent`}>
          ★
        </span>
      )}
      {Array.from({ length: emptyStars }).map((_, i) => (
        <span key={`empty-${i}`} className={`${sizeClasses[size]} text-divider-gray`}>
          ★
        </span>
      ))}
      {showValue && (
        <span className="ml-2 text-text-white text-sm">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

