import { render, screen } from "@testing-library/react";
import { Header } from "./Header";

describe("Header", () => {
  it("renders club title", () => {
    render(<Header />);
    expect(
      screen.getByText("Domowy Klub Filmowy im. Béli Tarra")
    ).toBeInTheDocument();
  });

  it("renders navigation links", () => {
    render(<Header />);
    expect(screen.getByText("Najbliższe spotkanie")).toBeInTheDocument();
    expect(screen.getByText("Wydarzyło się")).toBeInTheDocument();
    expect(screen.getByText("O nas")).toBeInTheDocument();
    expect(screen.getByText("Zapisy")).toBeInTheDocument();
    expect(screen.getByText("Kontakt i dojazd")).toBeInTheDocument();
  });
});
