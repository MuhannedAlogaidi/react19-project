export function FormAlert({ message }: { message: string | null }) {
  return message ? (
    <div className="form__error" role="alert">
      {message}
    </div>
  ) : null;
}
