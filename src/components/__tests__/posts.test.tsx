import { fireEvent, render, screen } from "@testing-library/react";
import { PostsCarousel } from "@/components/home/PostsCarousel";
import type { Post } from "@/data/types";

const post = (slug: string, title: string, date = "2026-12-03"): Post => ({
  slug,
  title,
  date,
  tag: "Announcement",
  excerpt: "Excerpt text",
  body: ["Body text"],
  cover: { kind: "plant" },
});
const posts = [post("a", "First"), post("b", "Second"), post("c", "Third"), post("d", "Fourth")];

describe("PostsCarousel", () => {
  it("links every card to its post and formats the date", () => {
    render(<PostsCarousel posts={posts} />);
    expect(screen.getByRole("link", { name: /First/ })).toHaveAttribute("href", "/posts/a");
    expect(screen.getAllByRole("link", { name: /^(First|Second|Third|Fourth)/ })).toHaveLength(4);
    expect(screen.getAllByText("Dec 3, 2026").length).toBeGreaterThan(0);
  });

  it("shows an empty state but keeps See more when there are no posts", () => {
    render(<PostsCarousel posts={[]} />);
    expect(screen.getByText("No posts yet")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Latest posts" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /See more posts/ })).toHaveAttribute("href", "/posts");
  });

  it("clamps titles to two lines", () => {
    render(<PostsCarousel posts={[post("long", "A very long title ".repeat(10))]} />);
    expect(screen.getByRole("heading", { name: /A very long title/ })).toHaveClass("line-clamp-2");
  });

  it("scrolls one card when Next is pressed", () => {
    render(<PostsCarousel posts={posts} />);
    const track = screen.getByRole("list", { name: "Latest posts" });
    const spy = vi.fn();
    track.scrollBy = spy;
    fireEvent.click(screen.getByRole("button", { name: "Next posts" }));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toMatchObject({ left: expect.any(Number) });
  });
});
