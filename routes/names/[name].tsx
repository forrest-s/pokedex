import { PageProps } from "$fresh/server.ts";
import { Layout } from "../../components/Layout.tsx"

// Route params arrive URL-encoded, so "mr mime" comes in as "mr%20mime".
function decodeName(name: string) {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

export default function Greet(props: PageProps) {
  const name = decodeName(props.params.name);
  const meta = {
    title: `Hello ${name}`,
    description: `A greeting for ${name}.`,
  };


  return (
    <>
      <Layout {...meta}>
        <h1>Hello {name}</h1>
      </Layout>
    </>);
}
