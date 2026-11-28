
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Plus,
  Trash2,
  Pencil,
  X,
  Check,
  GripVertical,
  Save,
  RotateCcw,
} from "lucide-react";

import type { Service, Product } from "@/lib/types";

export default function ServiceManager({
  services,
  products,
}: {
  services: Service[];
  products: Product[];
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");

  const [editing, setEditing] = useState<Service | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCover, setEditCover] = useState("");

  const [orderedServices, setOrderedServices] = useState<Service[]>(services);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  useEffect(() => {
    setOrderedServices(services);
    setOrderDirty(false);
  }, [services]);

  const imageOptions = products.filter((p) => p.image_url);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const r = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          cover_image_url: coverImage,
          cover_image_alt:
            imageOptions.find((p) => p.image_url === coverImage)?.image_alt ||
            name,
        }),
      });

      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not add service");

      setName("");
      setDescription("");
      setCoverImage("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  function beginEdit(service: Service) {
    setEditing(service);
    setEditName(service.name);
    setEditDescription(service.description || "");
    setEditCover(service.cover_image_url || "");
    setError("");
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;

    setBusy(true);
    setError("");

    try {
      const chosen = imageOptions.find((p) => p.image_url === editCover);

      const r = await fetch(`/api/services/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          description: editDescription,
          cover_image_url: editCover,
          cover_image_alt: chosen?.image_alt || editName,
        }),
      });

      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not update service");

      setEditing(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (
      !confirm(
        "Delete this service? Linked gallery work will remain but become unassigned."
      )
    ) {
      return;
    }

    const r = await fetch(`/api/services/${id}`, {
      method: "DELETE",
    });

    if (!r.ok) {
      alert("Could not delete service");
      return;
    }

    router.refresh();
  }

  function moveService(fromId: string, toId: string) {
    if (fromId === toId) return;

    setOrderedServices((current) => {
      const next = [...current];
      const fromIndex = next.findIndex((s) => s.id === fromId);
      const toIndex = next.findIndex((s) => s.id === toId);

      if (fromIndex < 0 || toIndex < 0) return current;

      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);

      return next;
    });

    setOrderDirty(true);
  }

  async function saveOrder() {
    setSavingOrder(true);
    setError("");

    try {
      const r = await fetch("/api/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderedIds: orderedServices.map((s) => s.id),
        }),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || "Could not save service order");
      }

      setOrderDirty(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save order");
    } finally {
      setSavingOrder(false);
    }
  }

  function resetOrder() {
    setOrderedServices(services);
    setOrderDirty(false);
    setDraggingId(null);
  }

  const coverSelect = (
    value: string,
    onChange: (v: string) => void
  ) => (
    <div className="field">
      <label>SERVICE COVER IMAGE</label>

      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Use first assigned project image</option>
        {imageOptions.map((p) => (
          <option key={p.id} value={p.image_url}>
            {p.name}
          </option>
        ))}
      </select>

      <p className="hint">
        Upload project images in Products &amp; images first, then choose one
        here.
      </p>

      {value && (
        <Image
          src={value}
          alt="Selected service cover"
          width={120}
          height={78}
          style={{ objectFit: "cover", borderRadius: 8 }}
        />
      )}
    </div>
  );

  return (
    <>
      <form onSubmit={add}>
        <div className="form-grid">
          <div className="field">
            <label>NEW SERVICE NAME</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. LED Signage & 3D Lettering"
              required
            />
          </div>

          <div className="field">
            <label>DESCRIPTION</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A short introduction"
            />
          </div>
        </div>

        <div className="form-grid">
          {coverSelect(coverImage, setCoverImage)}
        </div>

        {error && <p className="error">{error}</p>}

        <button className="admin-button" disabled={busy}>
          <Plus size={15} />
          {busy ? "Adding…" : "Add service"}
        </button>
      </form>

      <div className="service-order-toolbar">
        <div>
          <strong>Display order</strong>
          <p className="hint">
            Drag a service row up or down, then save your changes.
          </p>
        </div>

        <div className="service-order-actions">
          <button
            type="button"
            className="admin-button secondary"
            onClick={resetOrder}
            disabled={!orderDirty || savingOrder}
          >
            <RotateCcw size={14} />
            Reset
          </button>

          <button
            type="button"
            className="admin-button"
            onClick={saveOrder}
            disabled={!orderDirty || savingOrder}
          >
            <Save size={14} />
            {savingOrder ? "Saving…" : "Save order"}
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="table-wrap" style={{ marginTop: 14 }}>
        <table className="admin-table service-manager-table">
          <thead>
            <tr>
              <th>Move</th>
              <th>Cover</th>
              <th>Service</th>
              <th>URL slug</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {orderedServices.map((s, index) => (
              <tr
                key={s.id}
                draggable
                onDragStart={(e) => {
                  setDraggingId(s.id);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", s.id);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const fromId =
                    e.dataTransfer.getData("text/plain") || draggingId;

                  if (fromId) moveService(fromId, s.id);
                  setDraggingId(null);
                }}
                onDragEnd={() => setDraggingId(null)}
                className={[
                  draggingId === s.id ? "is-dragging" : "",
                  orderDirty ? "order-edited" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <td>
                  <span className="service-drag-handle" title="Drag to reorder">
                    <GripVertical size={18} />
                    <span>{index + 1}</span>
                  </span>
                </td>

                <td>
                  {s.cover_image_url ? (
                    <Image
                      src={s.cover_image_url}
                      alt={s.cover_image_alt || s.name}
                      width={58}
                      height={44}
                      style={{ objectFit: "cover", borderRadius: 5 }}
                    />
                  ) : (
                    <span className="hint">Auto</span>
                  )}
                </td>

                <td>{s.name}</td>
                <td>{s.slug}</td>
                <td>{s.description}</td>

                <td>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="admin-button secondary"
                      onClick={() => beginEdit(s)}
                      aria-label={`Edit ${s.name}`}
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className="admin-button danger"
                      onClick={() => remove(s.id)}
                      aria-label={`Delete ${s.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="admin-edit-panel">
          <div className="admin-edit-heading">
            <h3>Edit service</h3>

            <button
              type="button"
              className="admin-button secondary"
              onClick={() => setEditing(null)}
            >
              <X size={14} />
              Close
            </button>
          </div>

          <form onSubmit={saveEdit}>
            <div className="form-grid">
              <div className="field">
                <label>SERVICE NAME</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>DESCRIPTION</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid">
              {coverSelect(editCover, setEditCover)}
            </div>

            {error && <p className="error">{error}</p>}

            <button className="admin-button" disabled={busy}>
              <Check size={14} />
              {busy ? "Saving…" : "Save service changes"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
