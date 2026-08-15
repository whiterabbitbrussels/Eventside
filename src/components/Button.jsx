/**
 * The angled EMF button. The slant is a skew on the box with a counter-skew on
 * the label — unlike clip-path it keeps a complete outline, which the outlined
 * variant needs.
 */
export function Button({ variant, size = 'lg', href, children, ...rest }) {
  return (
    <a className={`btn btn--${size} btn--${variant}`} href={href} {...rest}>
      <span>{children}</span>
    </a>
  );
}
