import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  getRouteApi,
  RouterProvider,
} from "@tanstack/react-router";
import { useMemo, type ReactNode } from "react";
import { expect, waitFor } from "storybook/test";
import * as v from "valibot";

import preview from "#.storybook/preview";
import { musicBreakdownSchema, musicTypeSchema } from "#/routes/music.{-$breakdown}/-constants";
import type { TopAlbum, TopArtist, TopTrack } from "#/routes/music.{-$breakdown}/-query";
import { addNavigationTransitions } from "#/shared/lib/view-transitions";

import { MusicTopMusic, MusicTopMusicSkeleton, MusicTopMusicTabs } from "./index";

import "#/routes/music.{-$breakdown}/-components/recent-tracks/index.css";
import "#/routes/music.{-$breakdown}/-components/skeletons/index.css";

const musicRoute = getRouteApi("/music/{-$breakdown}/{-$type}");

function TopMusicContent({
  loading = false,
  tracks,
  albums,
  artists,
}: {
  tracks: ReadonlyArray<TopTrack>;
  albums: ReadonlyArray<TopAlbum>;
  artists: ReadonlyArray<TopArtist>;
  loading?: boolean;
}) {
  const { type = musicTypeSchema.fallback } = musicRoute.useParams();

  if (loading) return <MusicTopMusicSkeleton type={type} />;

  return {
    tracks: <MusicTopMusic tracks={tracks} />,
    albums: <MusicTopMusic albums={albums} />,
    artists: <MusicTopMusic artists={artists} />,
  }[type];
}

function createDemoRouter(children: ReactNode, initialEntry: string) {
  const root = createRootRoute();

  const music = createRoute({
    getParentRoute: () => root,
    path: "/music/{-$breakdown}/{-$type}",
    params: {
      parse: v.parser(
        v.object({
          breakdown: v.optional(musicBreakdownSchema),
          type: v.optional(musicTypeSchema),
        }),
      ),
    },
    validateSearch: v.object({ period: v.optional(v.string()) }),
    component: () => (
      <>
        <MusicTopMusicTabs />
        {children}
      </>
    ),
  });

  const router = createRouter({
    routeTree: root.addChildren([music]),
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  });

  addNavigationTransitions(router);

  return router;
}

function TopMusicDemo({
  children,
  initialEntry = "/music/top/tracks",
}: {
  children: ReactNode;
  initialEntry?: string;
}) {
  const router = useMemo(() => createDemoRouter(children, initialEntry), [children, initialEntry]);

  return <RouterProvider router={router} />;
}

const meta = preview.meta({
  title: "Music/Top Music",
  component: TopMusicContent,
  render: (args) => (
    <TopMusicDemo>
      <TopMusicContent {...args} />
    </TopMusicDemo>
  ),
  args: {
    tracks: [
      { name: "Lost Chapter", artist: "Pentakill", rank: 1, playcount: 290 },
      { name: "Let It Happen", artist: "Tame Impala", rank: 2, playcount: 200 },
    ],
    albums: [
      { name: "Currents", artist: "Tame Impala", rank: 1, playcount: 1200 },
      { name: "In Rainbows", artist: "Radiohead", rank: 2, playcount: 900 },
    ],
    artists: [
      { name: "Scary Pockets", rank: 1, playcount: 4794 },
      { name: "Radiohead", rank: 2, playcount: 4000 },
    ],
  },
  parameters: {
    layout: "fullscreen",
    a11y: { test: "error" },
    docs: {
      description: {
        component:
          "Top tracks, albums, and artists for the same listening period, in that order, separated by secondary navigation links with decorative icons. MusicTopMusic accepts exactly one ranking prop (tracks, albums, or artists) and infers the panel type from it, including for empty arrays. This demo supplies data for all tabs. Tracks is the default at /music/top/tracks; /music/top/albums and /music/top/artists open the other rankings directly. Arrow keys move focus; Enter or Space follows a tab link. Only the selected ranking is visible and available to keyboard and assistive-technology users. Tabs remain available while data and artwork load, and links preserve the shared period. Secondary tab changes slide the selected ranking, with direction reversed in RTL and animations disabled for reduced motion.",
      },
    },
  },
});

export const Wide = meta.story({
  parameters: {
    viewport: {
      options: {
        desktop: { name: "Desktop", styles: { width: "1200px", height: "900px" } },
      },
    },
  },
  globals: { viewport: { value: "desktop", isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await waitFor(() => expect(canvas.getByRole("region", { name: "Top tracks" })).toBeVisible());
    await expect(canvas.queryByRole("region", { name: "Top artists" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("tab", { name: "Artists" }));
    await waitFor(() => expect(canvas.getByRole("region", { name: "Top artists" })).toBeVisible());
    await expect(canvas.queryByRole("region", { name: "Top tracks" })).not.toBeInTheDocument();
    await waitFor(() =>
      expect(document.documentElement.matches(":active-view-transition")).toBe(false),
    );
  },
});

export const Mobile = meta.story({
  parameters: {
    viewport: {
      options: {
        mobile: { name: "Mobile", styles: { width: "390px", height: "844px" } },
      },
    },
  },
  globals: { viewport: { value: "mobile", isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("tab", { name: "Tracks" }));
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Albums" })).toHaveFocus();
    await waitFor(() => expect(canvas.getByRole("region", { name: "Top tracks" })).toBeVisible());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByRole("region", { name: "Top albums" })).toBeVisible());
    await waitFor(() =>
      expect(document.documentElement.matches(":active-view-transition")).toBe(false),
    );
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await waitFor(() => expect(canvas.getByRole("region", { name: "Top artists" })).toBeVisible());
    await waitFor(() =>
      expect(document.documentElement.matches(":active-view-transition")).toBe(false),
    );
  },
});

export const Empty = meta.story({ args: { tracks: [], albums: [], artists: [] } });

export const Albums = meta.story({
  render: (args) => (
    <TopMusicDemo initialEntry="/music/top/albums">
      <TopMusicContent {...args} />
    </TopMusicDemo>
  ),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("tab", { name: "Albums" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await waitFor(() => expect(canvas.getByRole("region", { name: "Top albums" })).toBeVisible());
    await expect(canvas.getByText("Currents")).toBeVisible();
    await expect(canvas.queryByRole("region", { name: "Top tracks" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("region", { name: "Top artists" })).not.toBeInTheDocument();
  },
});

export const Artists = meta.story({
  render: (args) => (
    <TopMusicDemo initialEntry="/music/top/artists">
      <TopMusicContent {...args} />
    </TopMusicDemo>
  ),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("tab", { name: "Artists" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await waitFor(() => expect(canvas.getByRole("region", { name: "Top artists" })).toBeVisible());
    await expect(canvas.queryByRole("region", { name: "Top tracks" })).not.toBeInTheDocument();
  },
});

export const Loading = meta.story({
  render: (args) => (
    <TopMusicDemo>
      <TopMusicContent {...args} loading />
    </TopMusicDemo>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "The secondary tabs stay interactive while the selected ranking shows skeleton rows. Neutral placeholders pulse with staggered timing and remain static with reduced motion. One named progress element describes the combined loading state.",
      },
    },
  },
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole("progressbar")).toHaveAccessibleName(
      "Loading top music...",
    );
    await expect(canvas.queryByRole("list")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("tab", { name: "Artists" }));
    await waitFor(() => expect(canvas.getByRole("tabpanel", { name: "Artists" })).toBeVisible());
    await waitFor(() =>
      expect(document.documentElement.matches(":active-view-transition")).toBe(false),
    );
  },
});
