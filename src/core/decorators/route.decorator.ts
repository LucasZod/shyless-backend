import { SetMetadata } from "@nestjs/common";
import { METADATA_KEY, MetadataType } from "./fields-decorator";

export const Open = () => SetMetadata<MetadataType, boolean>(METADATA_KEY.OPEN, true);