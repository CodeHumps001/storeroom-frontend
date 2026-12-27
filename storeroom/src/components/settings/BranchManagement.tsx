"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Building2, ArrowRightLeft, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import apiRequest from "@/lib/api";
import { useMe } from "@/hooks/Useme";
import { Product } from "@/types";

interface Branch {
  id: string;
  name: string;
  location: string;
  phone: string | null;
  isMainBranch: boolean;
}

interface StaffMember {
  id: string;
  name: string;
  email: string;
  branchId: string | null;
  role: string;
}

export default function BranchManagement() {
  const { me, refetch } = useMe();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [productId, setProductId] = useState("");
  const [fromBranchId, setFromBranchId] = useState("");
  const [toBranchId, setToBranchId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingBranchId, setEditingBranchId] = useState("");
  const [editName, setEditName] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editPhone, setEditPhone] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [branchResponse, staffResponse, productsResponse] = await Promise.all([
        apiRequest("/branches"),
        apiRequest("/staff"),
        apiRequest("/products"),
      ]);
      setBranches(branchResponse.data);
      setStaff(staffResponse.data);
      setProducts(productsResponse.data);
      setFromBranchId((current) => current || branchResponse.data[0]?.id || "");
      setToBranchId((current) => current || branchResponse.data[1]?.id || "");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not load branch data");
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/branches"), apiRequest("/staff"), apiRequest("/products")])
      .then(([branchResponse, staffResponse, productsResponse]) => {
        if (!active) return;
        setBranches(branchResponse.data);
        setStaff(staffResponse.data);
        setProducts(productsResponse.data);
        setFromBranchId((current) => current || branchResponse.data[0]?.id || "");
        setToBranchId((current) => current || branchResponse.data[1]?.id || "");
      })
      .catch((err: unknown) => {
        if (active) setMessage(err instanceof Error ? err.message : "Could not load branch data");
      });
    return () => {
      active = false;
    };
  }, []);

  const updateBranch = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await apiRequest(`/branches/${editingBranchId}`, {
        method: "PATCH",
        body: JSON.stringify({ name: editName, location: editLocation, phone: editPhone }),
      });
      setEditingBranchId("");
      await refresh();
      await refetch();
      setMessage("Branch updated");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not update branch");
    } finally {
      setSaving(false);
    }
  };

  const createBranch = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await apiRequest("/branches", {
        method: "POST",
        body: JSON.stringify({ name, location, phone }),
      });
      setName("");
      setLocation("");
      setPhone("");
      await refresh();
      await refetch();
      setMessage("Branch created");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not create branch");
    } finally {
      setSaving(false);
    }
  };

  const assignStaff = async (userId: string, branchId: string) => {
    try {
      await apiRequest(`/branches/staff/${userId}`, {
        method: "PATCH",
        body: JSON.stringify({ branchId: branchId || null }),
      });
      await refresh();
      setMessage("Staff branch access updated");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not update staff access");
    }
  };

  const transferStock = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await apiRequest("/branches/transfers", {
        method: "POST",
        body: JSON.stringify({ productId, fromBranchId, toBranchId, quantity: Number(quantity) }),
      });
      setQuantity("");
      await refresh();
      setMessage("Stock transferred");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not transfer stock");
    } finally {
      setSaving(false);
    }
  };

  if (me?.role !== "OWNER") return null;

  const controlClass = "h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900";

  return (
    <section className="mt-6 space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Branches</h2>
        <p className="text-sm text-zinc-500">Manage locations, staff access, and branch stock.</p>
      </div>
      {message && <p role="status" className="text-sm text-orange-600">{message}</p>}
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="border-zinc-200 dark:border-zinc-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Building2 className="h-4 w-4 text-orange-500" /> Add branch</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createBranch} className="grid gap-3 sm:grid-cols-3">
              <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Branch name" required />
              <Input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Location" required />
              <Input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone (optional)" />
              <Button disabled={saving} className="bg-orange-500 text-white hover:bg-orange-600 sm:col-span-3">Create branch</Button>
            </form>
            <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
              {branches.map((branch) => (
                <div key={branch.id} className="border-b border-zinc-100 py-2 last:border-0 dark:border-zinc-800">
                  {editingBranchId === branch.id ? (
                    <form onSubmit={updateBranch} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto_auto]">
                      <Input value={editName} onChange={(event) => setEditName(event.target.value)} aria-label="Branch name" required />
                      <Input value={editLocation} onChange={(event) => setEditLocation(event.target.value)} aria-label="Branch location" required />
                      <Input value={editPhone} onChange={(event) => setEditPhone(event.target.value)} aria-label="Branch phone" />
                      <Button type="submit" size="sm" disabled={saving}>Save</Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => setEditingBranchId("")}>Cancel</Button>
                    </form>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium">{branch.name}{branch.isMainBranch ? " · Main" : ""}</span>
                      <span className="flex items-center gap-2 text-zinc-500">
                        {branch.location}
                        <Button type="button" size="sm" variant="outline" onClick={() => {
                          setEditingBranchId(branch.id);
                          setEditName(branch.name);
                          setEditLocation(branch.location);
                          setEditPhone(branch.phone ?? "");
                        }}>Edit</Button>
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 dark:border-zinc-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><ArrowRightLeft className="h-4 w-4 text-orange-500" /> Transfer stock</CardTitle>
          </CardHeader>
          <CardContent>
            {branches.length < 2 ? (
              <p className="text-sm text-zinc-500">Create another branch to transfer stock.</p>
            ) : (
              <form onSubmit={transferStock} className="grid gap-3 sm:grid-cols-2">
                <select className={controlClass} value={productId} onChange={(event) => setProductId(event.target.value)} required>
                  <option value="">Select product</option>
                  {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                </select>
                <Input type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="Quantity" required />
                <select className={controlClass} value={fromBranchId} onChange={(event) => setFromBranchId(event.target.value)} required>
                  {branches.map((branch) => <option key={branch.id} value={branch.id}>From: {branch.name}</option>)}
                </select>
                <select className={controlClass} value={toBranchId} onChange={(event) => setToBranchId(event.target.value)} required>
                  {branches.map((branch) => <option key={branch.id} value={branch.id}>To: {branch.name}</option>)}
                </select>
                <Button disabled={saving || !productId || fromBranchId === toBranchId} className="bg-orange-500 text-white hover:bg-orange-600 sm:col-span-2">Transfer stock</Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card className="border-zinc-200 dark:border-zinc-800 xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><UserRound className="h-4 w-4 text-orange-500" /> Staff branch access</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {staff.filter((member) => member.id !== me.id).map((member) => (
              <div key={member.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="text-sm font-medium">{member.name}</p><p className="text-xs text-zinc-500">{member.email}</p></div>
                <select className={controlClass + " sm:max-w-xs"} value={member.branchId ?? ""} onChange={(event) => void assignStaff(member.id, event.target.value)}>
                  {member.role === "BRANCH_MANAGER" && <option value="">All branches</option>}
                  {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                </select>
              </div>
            ))}
            {staff.filter((member) => member.id !== me.id).length === 0 && <p className="py-2 text-sm text-zinc-500">No staff accounts yet.</p>}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
