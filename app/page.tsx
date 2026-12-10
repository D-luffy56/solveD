import type { Metadata } from "next";
import { frontierHTML } from "./frontier-content";
import { FrontierRuntime } from "./frontier-runtime";
import "../public/frontier/style.css";
export const metadata: Metadata = {
  title: "SOLVED - The Engineering Frontier",
  description: "Computational fluid dynamics, scientific machine learning, numerical verification and engineering workflows. Explore the work of M. V. Dharaneesh.",
};
export default function Home(){return <><div dangerouslySetInnerHTML={{__html:frontierHTML}}/><FrontierRuntime/><script type="module" src="/frontier/bootstrap.js" /></>;}

