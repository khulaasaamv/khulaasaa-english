import EnglishDesktopHeader from "../components/EnglishDesktopHeader";
import EnglishThemeBoot from "../components/EnglishThemeBoot";
import "./edition-theme.css";

export default function EnglishLayout({ children }) {
  return (
    <>
      <EnglishThemeBoot />
      <EnglishDesktopHeader />
      {children}
    </>
  );
}