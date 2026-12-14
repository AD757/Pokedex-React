import React, { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import tokens from "../styles/theme";

/** Vertical scroll distance (px) after which the button becomes visible. */
const SCROLL_THRESHOLD = 400;

const ArrowUpIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M12 19V6" />
    <path d="M5 12l7-7 7 7" />
  </svg>
);

export const ScrollToTopButton: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > SCROLL_THRESHOLD);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <Button
      type="button"
      onClick={scrollToTop}
      $visible={isVisible}
      aria-label="Scroll back to top"
      title="Scroll back to top"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
    >
      <ArrowUpIcon />
    </Button>
  );
};

const Button = styled.button<{ $visible: boolean }>`
  position: fixed;
  right: max(2.4rem, calc(env(safe-area-inset-right, 0px) + 1.6rem));
  bottom: max(2.4rem, calc(env(safe-area-inset-bottom, 0px) + 1.6rem));
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 5rem;
  height: 5rem;
  padding: 0;
  color: ${tokens.colors.text};
  background-color: ${tokens.colors.surfaceSolid};
  border: 1px solid ${tokens.colors.borderStrong};
  border-radius: ${tokens.radii.pill};
  box-shadow: ${tokens.shadows.md};
  backdrop-filter: blur(10px);
  cursor: pointer;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transform: translateY(${({ $visible }) => ($visible ? "0" : "12px")});
  pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};
  transition: ${tokens.transitions.base};

  &:hover {
    color: ${tokens.colors.text};
    background-color: ${tokens.colors.surfaceHover};
    border-color: ${tokens.colors.borderStrong};
    transform: translateY(-3px);
  }

  &:focus-visible {
    outline: 3px solid ${tokens.colors.primary};
    outline-offset: 3px;
  }

  &:active {
    transform: translateY(0);
  }

  @media ${tokens.media.md} {
    width: 4.6rem;
    height: 4.6rem;
  }
`;
