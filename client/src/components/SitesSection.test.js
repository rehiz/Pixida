import { render, fireEvent } from "@testing-library/react";
import SitesSection from "./SitesSection";

test("a refused thumbnail falls back to the original once", () => {
  const base = "https://upload.wikimedia.org/wikipedia/commons";
  const sites = [{ xid: "1", name: "A", url: "#", image: `${base}/thumb/d/de/A.jpg/330px-A.jpg` }];
  const { container } = render(<SitesSection sites={sites} />);
  const img = container.querySelector("img");
  fireEvent.error(img);
  expect(img.src).toBe(`${base}/d/de/A.jpg`);
  fireEvent.error(img);
  expect(img.src).toBe(`${base}/d/de/A.jpg`);
});
