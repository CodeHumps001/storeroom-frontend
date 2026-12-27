"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useMe } from "@/hooks/Useme";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function BranchSwitcher({
  allowAll = false,
}: {
  allowAll?: boolean;
}) {
  const { me } = useMe();
  const branches = me?.organization.branches ?? [];
  const storageKey = allowAll ? "adminBranchId" : "activeBranchId";
  const subscribe = useCallback((onChange: () => void) => {
    window.addEventListener("storeroom:branch-change", onChange);
    return () => window.removeEventListener("storeroom:branch-change", onChange);
  }, []);
  const storedBranchId = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(storageKey) ?? localStorage.getItem("activeBranchId") ?? "",
    () => "",
  );
  const assignedBranchId = me?.allBranchesAccess ? "" : me?.branchId ?? "";
  const branchId =
    assignedBranchId ||
    (allowAll && storedBranchId === "all" ? "all" : "") ||
    (branches.some((branch) => branch.id === storedBranchId) ? storedBranchId : "") ||
    branches.find((branch) => branch.isMainBranch)?.id ||
    branches[0]?.id ||
    "";

  useEffect(() => {
    if (!me || branches.length === 0) return;
    if (localStorage.getItem(storageKey) !== branchId || localStorage.getItem("activeBranchId") !== branchId) {
      localStorage.setItem(storageKey, branchId);
      localStorage.setItem("activeBranchId", branchId);
      window.dispatchEvent(new Event("storeroom:branch-change"));
    }
  }, [branchId, branches.length, me, storageKey]);

  if (!me || branches.length === 0) return null;

  if (branches.length === 1) {
    return (
      <span className="max-w-[120px] truncate rounded-lg border border-zinc-200 px-2.5 py-2 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
        {branches[0].name}
      </span>
    );
  }

  const changeBranch = (value: string) => {
    localStorage.setItem(storageKey, value);
    localStorage.setItem("activeBranchId", value);
    window.dispatchEvent(new Event("storeroom:branch-change"));
  };

  return (
    <Select value={branchId} onValueChange={changeBranch}>
      <SelectTrigger className="h-9 w-[150px] border-zinc-200 bg-white text-xs dark:border-zinc-700 dark:bg-zinc-900">
        <SelectValue placeholder="Choose branch" />
      </SelectTrigger>
      <SelectContent>
        {allowAll && me.allBranchesAccess && (
          <SelectItem value="all">All Branches</SelectItem>
        )}
        {branches.map((branch) => (
          <SelectItem key={branch.id} value={branch.id}>
            {branch.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
