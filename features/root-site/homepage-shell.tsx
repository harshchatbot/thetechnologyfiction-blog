import type { Category, Post } from "@/types/content";
import { HeroFlythrough } from "@/features/home/hero-flythrough";
import { Journey } from "@/features/home/journey";
import { Statement } from "@/features/home/statement";
import { HomeMotion } from "@/features/home/home-motion";
import { Practice } from "@/features/home/practice";
import { Coaching } from "@/features/home/coaching";
import { Journal } from "@/features/home/journal";
import { Closing } from "@/features/home/closing";

export function HomepageShell({ latestPosts }: { latestPosts: Post[]; categories: Category[] }) {
  return (
    <div className="home">
      <HomeMotion />
      <HeroFlythrough />
      <Journey />
      <Statement />
      <Practice />
      <Coaching />
      <Journal posts={latestPosts} />
      <Closing />
    </div>
  );
}
