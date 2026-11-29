export default function FormField({ label, name, error, hint, ...inputProps }) {
  return (
    <label className="field" htmlFor={name}>
      <span className="field__label">{label}</span>
      <input
        id={name}
        name={name}
        className={`field__input${error ? " field__input--error" : ""}`}
        aria-invalid={Boolean(error)}
        {...inputProps}
      />
      {hint && !error && <span className="field__hint">{hint}</span>}
      {error && (
        <span className="field__error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}