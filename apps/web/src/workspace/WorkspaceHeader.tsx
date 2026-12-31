import { useRef } from "react";
import type { Ref } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  SidebarTrigger,
} from "@repo/core-ui";
import { routePath } from "./routes";
import { toolCatalog } from "./tools";
import type { ToolRoute } from "./routes";
import { siteBasePath } from "./site";
import { ToolSettingsTrigger } from "./ToolSettingsSidebar";
import { Wordmark } from "./InkArtwork";

export const WorkspaceHeader = ({
  route,
  locked,
  heading,
  onNavigate,
}: {
  route: ToolRoute;
  locked: boolean;
  heading: Ref<HTMLHeadingElement>;
  onNavigate: (route: ToolRoute) => void;
}) => {
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const pendingHome = useRef(false);
  return (
    <header className="sticky top-0 z-10 flex min-h-16 shrink-0 items-center gap-2 border-b bg-background px-2.5 md:px-6 lg:px-10">
      <SidebarTrigger />
      <Breadcrumb className="min-w-0">
        <BreadcrumbList>
          <BreadcrumbItem className="hidden md:inline-flex">
            <BreadcrumbLink
              href={routePath("home", siteBasePath)}
              aria-disabled={locked}
              className="aria-disabled:opacity-50"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                  return;
                }
                event.preventDefault();
                onNavigate("home");
              }}
            >
              PDFBurrow
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem className="shrink-0 md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  ref={menuTrigger}
                  variant="ghost"
                  className="px-0 text-foreground"
                  aria-label="Show breadcrumb navigation"
                >
                  <Wordmark compact={route !== "home"} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                onCloseAutoFocus={(event) => {
                  if (pendingHome.current) {
                    event.preventDefault();
                    menuTrigger.current?.focus();
                    pendingHome.current = false;
                    onNavigate("home");
                  }
                }}
              >
                <DropdownMenuItem
                  disabled={locked}
                  onSelect={() => {
                    pendingHome.current = true;
                  }}
                >
                  PDFBurrow home
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="max-md:h-5 max-md:border-r max-md:[&>svg]:hidden" />
          <BreadcrumbItem>
            <BreadcrumbPage asChild>
              <h1
                id="page-heading"
                ref={heading}
                tabIndex={-1}
                className="rounded-sm text-sm leading-snug focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:text-base"
              >
                {route === "home" ? "Free PDF tools" : toolCatalog.title(route)}
              </h1>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {route !== "home" && route !== "not-found" && route !== "markup" && route !== "seal" && (
        <ToolSettingsTrigger />
      )}
    </header>
  );
};
