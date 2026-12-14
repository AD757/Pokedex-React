import { createGlobalStyle } from "styled-components";
import tokens from "./theme";

export default createGlobalStyle`
  * {
    padding: 0;
    margin: 0;
    box-sizing: border-box;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    font-family: ${tokens.fonts.base};
  }

  html,
  :root {
    font-size: 62.5%;
  }

  html, body {
    background-color: ${tokens.colors.bg};
    background-image:
      radial-gradient(circle at 15% -10%, rgba(255, 83, 80, 0.12), transparent 45%),
      radial-gradient(circle at 90% 0%, rgba(83, 131, 255, 0.10), transparent 42%);
    background-attachment: fixed;
    background-repeat: no-repeat;
    color: ${tokens.colors.text};
    transition: background-color .2s;
  }

  body {  
    font-size: 1.8rem;
    width: 100vw;
    height: 100vh;

    @media (min-width: 1100px) {
      width: 100%;
      height: 100%;
    }
  }

  button {
    cursor: pointer;
    border: 0;
    font: inherit;
    color: inherit;
  }

  input {
    font: inherit;
  }

  svg {
    cursor: pointer
  }

  ul {
    list-style:none;
  }

  li {
    list-style-type: none;
    font-size: 3rem;
  }

  a {
    text-decoration:none;
    color: unset;
  }

  ::selection {
    background-color: ${tokens.colors.primarySoft};
    color: ${tokens.colors.text};
  }

  @keyframes loadAnimation {
    0% {
      opacity: 0;
    }

    100% {
      opacity: 1;
    }
  }
`;
