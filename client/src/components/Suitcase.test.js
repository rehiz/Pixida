import { render } from "@testing-library/react";
import Suitcase from "./Suitcase";

test("only a trip to Abu Dhabi gets the jersey", () => {
  const { container, rerender } = render(<Suitcase packed={[]} closed to="auh" />);
  expect(container.querySelector(".case_jersey")).not.toBeNull();
  rerender(<Suitcase packed={[]} closed to="DXB" />);
  expect(container.querySelector(".case_jersey")).toBeNull();
});
