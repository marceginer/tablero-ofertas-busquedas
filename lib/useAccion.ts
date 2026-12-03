"use client";
import { useActionState, startTransition, type FormEvent } from "react";

/** Igual que useActionState pero sin el reseteo automático del formulario de React 19 (conserva lo escrito si hay error). */
export function useAccion<S>(accion: (s: S, fd: FormData) => Promise<S>) {
  const [estado, dispatch, pendiente] = useActionState(accion as (s: Awaited<S>, fd: FormData) => Promise<S>, undefined as Awaited<S>);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return { estado, onSubmit, pendiente };
}
