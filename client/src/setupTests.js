// Adds DOM matchers such as toBeInTheDocument()
import "@testing-library/jest-dom/vitest";
import { clearKept } from "./useKept.js";

afterEach(clearKept);
