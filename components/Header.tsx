"use client";

import Link from "next/link";
import Image from "next/image";
import menuLinks from "@/data/menu";
import SocialSharing from "./SocialSharing";
import Search, { SearchItem } from "./Search";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";
import {
  RiInstagramLine,
  RiYoutubeFill,
  RiGithubFill,
  RiTiktokFill,
  RiPatreonFill,
  RiUser3Line,
} from "react-icons/ri";

import { useEffect, useRef, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { SITE_NAME } from "@/lib/seo";
import { usePublicAuth } from "@/lib/public-auth-context";
import NotificationBell from "./NotificationBell";
import SeasonalMark from "./SeasonalMark";

export default function Header() {
  const [allArticles, setAllArticles] = useState<SearchItem[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileNavRef = useRef<HTMLElement>(null);
  const { user, profile } = usePublicAuth();
  const accountPhotoURL = profile?.photoURL || user?.photoURL || "";
  const accountLabel = user ? "Open your profile" : "Sign in or create an account";

  // Fetch minimal article data on mount
  useEffect(() => {
    (async () => {
      try {
        const q = query(
          collection(db, "articles"),
          where("publish", "==", true),
        );
        const snap = await getDocs(q);
        const items = [...snap.docs]
          .sort(
            (a, b) =>
              (b.get("date")?.toMillis?.() || 0) -
              (a.get("date")?.toMillis?.() || 0),
          )
          .map((d) => {
            const data = d.data() as any;
            return {
              id: d.id,
              title: data.title || "",
              slug: data.slug || "",
              img: data.img || "",
              imgAlt: data.imgAlt || data.title || "",
            } as SearchItem;
          });
        setAllArticles(items);
      } catch (error) {
        console.error("Error fetching articles for search:", error);
      }
    })();
  }, []);

  return (
    <header className="relative z-40 mx-auto flex w-full max-w-[95rem] flex-col justify-between px-4 pt-4 sm:pb-2 md:pb-4 md:pt-8 lg:pb-4">
      <div className="flex">
        {/* Logo */}
        <div className="flex flex-1">
          <Link
            href="/"
            aria-label={`${SITE_NAME} home`}
            className="flex items-center gap-3 w-fit"
          >
            <span className="relative inline-flex shrink-0">
              <Image
                className="h-auto w-10 shrink-0 md:w-12"
                src="/logos/LAP-Logo-Transparent.png"
                alt={`${SITE_NAME} logo`}
                width={600}
                height={600}
                priority
              />
              <SeasonalMark className="lap-seasonal-logo-mark" />
            </span>
            <span className="sr-only">{SITE_NAME}</span>
          </Link>
        </div>

        {/* Mobile menu */}
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger
            aria-labelledby="button-label"
            className="relative z-10 md:hidden"
          >
            <span id="button-label" hidden>
              Menu
            </span>
            <svg
              aria-hidden="true"
              width="25"
              height="16"
              viewBox="0 0 25 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="25" height="4" fill="white" />
              <rect y="6" width="25" height="4" fill="white" />
              <rect y="12" width="25" height="4" fill="white" />
            </svg>
          </SheetTrigger>
          <SheetContent
            side="top"
            className="max-h-[100dvh] w-full overflow-y-auto border-b border-white/30 bg-[#121212] px-4 pb-8 pt-16 text-white shadow-[0_24px_64px_rgba(0,0,0,0.55)] sm:px-6"
            aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              mobileNavRef.current?.focus({ preventScroll: true });
            }}
            onPointerDownOutside={() => setIsMobileMenuOpen(false)}
          >
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <nav
              ref={mobileNavRef}
              tabIndex={-1}
              className="flex flex-1 flex-col justify-end gap-6 focus:outline-none"
              aria-label="Primary navigation"
            >
              {/* Mobile Search */}
              <Search
                articles={allArticles}
                className="w-full"
                onSearchSelect={() => setIsMobileMenuOpen(false)}
              />

              {menuLinks.map((m, i) => (
                <Link
                  key={i}
                  href={m.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {m.label}
                </Link>
              ))}
              <div className="flex flex-wrap items-center gap-4">
                <NotificationBell inline onNavigate={() => setIsMobileMenuOpen(false)} />
                <Link
                  href="/account"
                  aria-label={accountLabel}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center text-2xl text-white transition-colors duration-300 hover:text-[#8a2ae3]"
                >
                  {accountPhotoURL ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={accountPhotoURL}
                      alt="Your profile picture"
                      className="lap-seasonal-avatar h-5 w-5 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <RiUser3Line aria-hidden="true" />
                  )}
                </Link>
              </div>
              <svg
                width="15"
                height="1"
                viewBox="0 0 15 1"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect width="15" height="1" fill="white" />
              </svg>
              <SocialSharing
                links={[
                  {
                    href: "https://www.youtube.com/@lap-tutorials",
                    ariaLabel: "Visit our YouTube channel",
                    Icon: RiYoutubeFill,
                  },
                  {
                    href: "https://github.com/LAP-Tutorials",
                    ariaLabel: "Visit our GitHub page",
                    Icon: RiGithubFill,
                  },
                  {
                    href: "https://www.instagram.com/lap.mgmt.team/",
                    ariaLabel: "Visit our Instagram page",
                    Icon: RiInstagramLine,
                  },
                  {
                    href: "https://www.tiktok.com/@lap_mgmt",
                    ariaLabel: "Visit our TikTok page",
                    Icon: RiTiktokFill,
                  },
                  {
                    href: "https://patreon.com/lap_mgmt",
                    ariaLabel: "Visit our Patreon page",
                    Icon: RiPatreonFill,
                  },
                ]}
              />
            </nav>
          </SheetContent>
        </Sheet>

        {/* Desktop nav */}
        <nav
          className="relative z-10 hidden flex-1 items-center justify-end gap-6 md:flex"
          aria-labelledby="desktop-nav"
        >
          {/* Search box */}
          <Search articles={allArticles} className="ml-6 w-64" />

          {menuLinks.map((m, i) => (
            <Link
              key={i}
              href={m.href}
              className="hover:text-[#8a2ae3] transition ease-in-out duration-300"
            >
              {m.label}
            </Link>
          ))}
          <NotificationBell />
          <Link
            href="/account"
            aria-label={accountLabel}
            className="inline-flex items-center justify-center text-2xl text-white transition-colors duration-300 hover:text-[#8a2ae3]"
          >
            {accountPhotoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={accountPhotoURL}
                alt="Your profile picture"
                className="lap-seasonal-avatar h-6 w-6 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <RiUser3Line aria-hidden="true" />
            )}
          </Link>
          <svg
            width="15"
            height="1"
            viewBox="0 0 15 1"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="15" height="1" fill="white" />
          </svg>

          <SocialSharing
            links={[
              {
                href: "https://www.youtube.com/@lap-tutorials",
                ariaLabel: "Visit our YouTube channel",
                Icon: RiYoutubeFill,
              },
              {
                href: "https://github.com/LAP-Tutorials",
                ariaLabel: "Visit our GitHub page",
                Icon: RiGithubFill,
              },
              {
                href: "https://www.instagram.com/lap.mgmt.team/",
                ariaLabel: "Visit our Instagram page",
                Icon: RiInstagramLine,
              },
              {
                href: "https://www.tiktok.com/@lap_mgmt",
                ariaLabel: "Visit our TikTok page",
                Icon: RiTiktokFill,
              },
              {
                href: "https://patreon.com/lap_mgmt",
                ariaLabel: "Visit our Patreon page",
                Icon: RiPatreonFill,
              },
            ]}
          />
        </nav>
      </div>

      <hr className="border-white border-t-0 border mt-4" />
    </header>
  );
}
