import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { StoreLayout } from "@/components/Storefront";
import { supabase } from "@/lib/supabase";

type Todo = {
  id: string | number;
  name?: string;
  [key: string]: unknown;
};

export const Route = createFileRoute("/supabase-test")({
  component: SupabaseTestPage,
});

function SupabaseTestPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getTodos() {
      if (!supabase) {
        setError(
          "Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.",
        );
        setLoading(false);
        return;
      }

      const { data, error: queryError } = await supabase.from("todos").select();

      if (queryError) {
        setError(queryError.message);
      } else if (data) {
        setTodos(data as Todo[]);
      }

      setLoading(false);
    }

    getTodos();
  }, []);

  return (
    <StoreLayout>
      <section className="page-width content-page">
        <p className="page-kicker">SUPABASE TEST</p>
        <h1>Todos Query Check</h1>
        {loading && <p>Loading todos...</p>}
        {error && <p role="alert">Error: {error}</p>}
        {!loading && !error && todos.length === 0 && (
          <p>Connected to Supabase, no rows found in the todos table.</p>
        )}
        {!loading && !error && todos.length > 0 && (
          <ul>
            {todos.map((todo) => (
              <li key={todo.id}>{todo.name ?? JSON.stringify(todo)}</li>
            ))}
          </ul>
        )}
      </section>
    </StoreLayout>
  );
}
