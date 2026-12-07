import './wordmark.css';

export function HireMeWordmark({ size = 'compact' }: { size?: 'compact' | 'sign-in' | 'small' }) {
  return (
    <span className="hireme-wordmark" data-size={size}>
      Hire<span>Me</span>
    </span>
  );
}
