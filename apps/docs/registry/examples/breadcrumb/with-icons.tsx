import { FolderIcon, HomeIcon } from "@ashlar-ui/ui/icons"
import { Tooltip, TooltipContent, TooltipTrigger } from "@ashlar-ui/ui/components/tooltip"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@ashlar-ui/ui/components/breadcrumb"

export default function BreadcrumbWithIcons() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <Tooltip>
            <TooltipTrigger as={BreadcrumbLink} href="#" aria-label="Home">
              <HomeIcon />
            </TooltipTrigger>
            <TooltipContent>Home</TooltipContent>
          </Tooltip>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">
            <FolderIcon />
            Trips
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>
            <FolderIcon />
            Kyoto, November
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
