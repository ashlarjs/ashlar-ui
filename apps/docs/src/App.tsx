import { AshlarRuntime } from "ashlarjs";
import { NavigationProgress } from "quartzdocs";
import { Loading } from "solid-js";
import { LocaleAlternates } from "@/components/site/locale-alternates";
import { SiteLocale } from "@/components/site/site-locale";
import { Router } from "./router";
import "./styles.css";

export default function App() {
  return (
    <Router>
      {(props) => (
        <SiteLocale>
          <AshlarRuntime />
          <LocaleAlternates />
          <NavigationProgress />
          <Loading>{props.children}</Loading>
        </SiteLocale>
      )}
    </Router>
  );
}
