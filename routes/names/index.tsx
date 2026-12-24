import { Handlers } from "$fresh/server.ts";
import { Layout } from "../../components/Layout.tsx";

export const handler: Handlers = {
  GET(req, ctx) {
    const name = new URL(req.url).searchParams.get("name")?.trim();
    if (name) {
      return new Response(null, {
        status: 303,
        headers: { location: `/names/${encodeURIComponent(name)}` },
      });
    }
    return ctx.render();
  },
};

// deno-lint-ignore no-explicit-any
export default function Home(props: any) {
  const meta = {
    title: "Names",
    description: "Type in a name to get a greeting.",
  };
  return (
    <>
      <Layout {...meta}>
       
        <h1>Names endpoint</h1>
        <form action="/names" method="get">
          <label for="inputName">Type in a name:</label>
          <input id='inputName' class='border-2 border-[#CC0000] rounded px-2 mx-2' type="text" name="name" required />
          <button class='border-2 border-[#CC0000] rounded px-2' type="submit">Submit</button>
        </form>

      </Layout>
    </>
  );
}