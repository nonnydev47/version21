import { UserCollections } from "@/components/custom-ui/wrappers/navbar-wrapper";
import useSWR from "swr";

export function useCollections() {
    const { data, mutate, isLoading } = useSWR<UserCollections>(
        "/api/collections"
    );

    return {
        collections: data ?? { packs: [], bundles: [] },
        isLoading,
        mutateCollections: mutate,
    };
}