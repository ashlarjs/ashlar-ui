import { AshlarRuntime } from "ashlarjs";
import { NavigationProgress } from "quartzdocs";
import { Loading } from "solid-js";
import { LocaleAlternates } from "@/components/site/locale-alternates";
import { Router } from "./router";
import "./styles.css";

export default function App() {
  return (
    <Router>
      {(props) => (
        <>
          <AshlarRuntime />
          <LocaleAlternates />
          <NavigationProgress />
          <Loading>{props.children}</Loading>
        </>
      )}
    </Router>
  );
}
