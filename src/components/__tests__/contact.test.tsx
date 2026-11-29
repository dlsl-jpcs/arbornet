import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ContactForm } from "@/components/home/ContactForm";

describe("ContactForm", () => {
  it("shows an error for each empty field and never reports success", async () => {
    const send = vi.fn();
    const user = userEvent.setup();
    render(<ContactForm send={send} />);
    await user.click(screen.getByRole("button", { name: /Send message/ }));
    expect(screen.getByText("Enter your name")).toBeInTheDocument();
    expect(screen.getByText("Enter your email")).toBeInTheDocument();
    expect(screen.getByText("Write a message")).toBeInTheDocument();
    expect(screen.queryByText(/Message sent/)).not.toBeInTheDocument();
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", async () => {
    const user = userEvent.setup();
    render(<ContactForm send={vi.fn()} />);
    await user.type(screen.getByLabelText("Email"), "cj@");
    await user.click(screen.getByRole("button", { name: /Send message/ }));
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  });

  it("shows sending, then the success message", async () => {
    let resolve!: (v: { ok: true }) => void;
    const send = vi.fn(() => new Promise<{ ok: true }>((r) => (resolve = r)));
    const user = userEvent.setup();
    render(<ContactForm send={send} />);
    await user.type(screen.getByLabelText("Name"), "CJ");
    await user.type(screen.getByLabelText("Email"), "cj@example.com");
    await user.type(screen.getByLabelText("Message"), "Hello Arboretum");
    await user.click(screen.getByRole("button", { name: /Send message/ }));
    expect(screen.getByRole("button", { name: /Sending/ })).toBeDisabled();
    resolve({ ok: true });
    expect(await screen.findByText("Message sent — we'll reply by email.")).toBeInTheDocument();
    expect(send).toHaveBeenCalledWith({ name: "CJ", email: "cj@example.com", message: "Hello Arboretum" });
  });
});
