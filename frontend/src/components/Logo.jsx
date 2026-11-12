import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';

/**
 * Logo — uses the real brand files.
 *  - logo-light.png   → dark wordmark (for light backgrounds)
 *  - logo-on-dark.png → white wordmark (for dark backgrounds)
 *
 * variant:
 *  - light-bg — force light-background logo
 *  - dark-bg  — force dark-background logo
 *  - auto     — follow the current theme
 */
export default function Logo({ size = 'md', variant = 'auto', className = '', linkTo = null }) {
  const { theme } = useTheme();

  const sizeClasses = {
    sm: 'h-8 max-w-[120px]',
    md: 'h-10 max-w-[160px]',
    lg: 'h-11 max-w-[190px]',
    xl: 'h-14 max-w-[230px]'
  };

  const imgClass = `${sizeClasses[size]} w-auto object-contain object-left flex-shrink-0`;

  const useDark =
    variant === 'dark-bg' || (variant === 'auto' && theme === 'dark');

  const logoVisual = (
    <span className="inline-flex items-center">
      <img src="/logo-light.png" alt="Lehko" className={`${imgClass} ${useDark ? 'hidden' : ''}`} />
      <img src="/logo-on-dark.png" alt="Lehko" className={`${imgClass} ${useDark ? '' : 'hidden'}`} />
    </span>
  );

  const logoContent = (
    <div className={`inline-flex items-center ${className}`}>{logoVisual}</div>
  );

  if (linkTo) {
    return (
      <Link to={linkTo} className="inline-flex items-center cursor-pointer">
        {logoContent}
      </Link>
    );
  }

  return logoContent;
}
