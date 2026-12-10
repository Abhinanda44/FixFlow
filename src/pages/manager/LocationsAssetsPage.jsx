import { useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  Edit3,
  MapPin,
  Package,
  Plus,
  Wrench,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { formatDate } from "../../utils/formatDate.js";
import {
  assetStatusLabel,
  assetStatusValue,
  categoryLabel,
  categoryValue,
} from "../../utils/statusHelpers.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import Modal from "../../components/common/Modal.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Button from "../../components/common/Button.jsx";
import "./LocationsAssetsPage.css";

const assetStatuses = ["Operational", "Needs repair", "Under maintenance"];
const categories = [
  "Electrical",
  "Plumbing",
  "HVAC / Air Conditioning",
  "Furniture",
  "IT / Network",
  "Cleaning",
  "Safety",
  "Other",
];

const blankBuilding = { name: "", code: "", address: "" };
const blankAsset = {
  id: "",
  buildingId: "",
  roomId: "",
  name: "",
  assetCode: "",
  category: "Other",
  status: "Operational",
};
const blankRoom = { id: "", buildingId: "", name: "", floor: "" };

export default function LocationsAssetsPage({ readOnly = false } = {}) {
  const {
    requests,
    buildings,
    rooms,
    assets,
    dataLoading,
    createBuilding,
    updateBuilding,
    createRoom,
    updateRoom,
    createAsset,
    updateAsset,
  } = useWorkspace();
  const [query, setQuery] = useState("");
  const [assetStatus, setAssetStatus] = useState("All assets");
  const [selected, setSelected] = useState(null);
  const [buildingForm, setBuildingForm] = useState(null);
  const [assetForm, setAssetForm] = useState(null);
  const [roomForm, setRoomForm] = useState(null);
  const [busy, setBusy] = useState(false);

  const buildingsById = useMemo(
    () => new Map(buildings.map((item) => [item.id, item])),
    [buildings],
  );
  const roomsById = useMemo(
    () => new Map(rooms.map((item) => [item.id, item])),
    [rooms],
  );

  const buildingRows = useMemo(
    () =>
      buildings
        .map((building) => {
          const buildingRooms = rooms.filter(
            (room) => room.building_id === building.id,
          );
          const buildingAssets = assets.filter(
            (asset) => asset.building_id === building.id,
          );
          return {
            ...building,
            kind: "building",
            rooms: buildingRooms,
            roomCount: buildingRooms.length,
            floorCount: new Set(buildingRooms.map((room) => room.floor).filter(Boolean)).size,
            assetCount: buildingAssets.length,
            openRequests: requests.filter(
              (request) =>
                request.buildingId === building.id &&
                !["Completed", "Rejected"].includes(request.status),
            ).length,
          };
        })
        .filter((building) =>
          `${building.name} ${building.code || ""} ${building.address || ""}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        ),
    [buildings, rooms, assets, requests, query],
  );

  const assetRows = useMemo(
    () =>
      assets
        .map((asset) => ({
          ...asset,
          kind: "asset",
          category: categoryLabel(asset.category),
          statusLabel: assetStatusLabel(asset.status || "operational"),
          statusValue: assetStatusValue(asset.status || "operational"),
          building: buildingsById.get(asset.building_id)?.name || "",
          room: roomsById.get(asset.room_id)?.name || "",
          requests: requests.filter(
            (request) => request.assetId === asset.id,
          ).length,
        }))
        .filter(
          (asset) =>
            (assetStatus === "All assets" ||
              asset.statusLabel === assetStatus) &&
            `${asset.name} ${asset.asset_code || ""} ${asset.category} ${asset.building} ${asset.room}`
              .toLowerCase()
              .includes(query.toLowerCase()),
        ),
    [assets, buildingsById, roomsById, requests, assetStatus, query],
  );

  const history = selected
    ? requests.filter((request) =>
        selected.kind === "building"
          ? request.buildingId === selected.id
          : request.assetId === selected.id,
      )
    : [];

  const openNewBuilding = () => {
    setSelected(null);
    setBuildingForm({ ...blankBuilding });
  };
  const openEditBuilding = (building) => {
    setSelected(null);
    setBuildingForm({
      id: building.id,
      name: building.name || "",
      code: building.code || "",
      address: building.address || "",
    });
  };
  const openNewRoom = (buildingId) => {
    setSelected(null);
    setRoomForm({ ...blankRoom, buildingId });
  };
  const openEditRoom = (room) => {
    setSelected(null);
    setRoomForm({
      id: room.id,
      buildingId: room.building_id,
      name: room.name || "",
      floor: room.floor || "",
    });
  };
  const openNewAsset = () => {
    setSelected(null);
    setAssetForm({ ...blankAsset });
  };
  const openEditAsset = (asset) => {
    setSelected(null);
    setAssetForm({
      id: asset.id,
      buildingId: asset.building_id || "",
      roomId: asset.room_id || "",
      name: asset.name || "",
      assetCode: asset.asset_code || "",
      category: categoryLabel(asset.category),
      status: assetStatusLabel(asset.status || "operational"),
    });
  };

  const saveBuildingForm = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const payload = {
      id: buildingForm.id,
      name: buildingForm.name.trim(),
      code: buildingForm.code.trim(),
      address: buildingForm.address.trim(),
    };
    const saved = buildingForm.id
      ? await updateBuilding(payload)
      : await createBuilding(payload);
    setBusy(false);
    if (saved) setBuildingForm(null);
  };

  const saveRoomForm = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const payload = {
      id: roomForm.id,
      buildingId: roomForm.buildingId,
      name: roomForm.name.trim(),
      floor: roomForm.floor.trim(),
    };
    const saved = roomForm.id
      ? await updateRoom(payload)
      : await createRoom(payload);
    setBusy(false);
    if (saved) setRoomForm(null);
  };

  const saveAssetForm = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const payload = {
      id: assetForm.id,
      buildingId: assetForm.buildingId,
      roomId: assetForm.roomId,
      name: assetForm.name.trim(),
      assetCode: assetForm.assetCode.trim(),
      category: categoryValue(assetForm.category),
      status: assetStatusValue(assetForm.status),
    };
    const saved = assetForm.id
      ? await updateAsset(payload)
      : await createAsset(payload);
    setBusy(false);
    if (saved) setAssetForm(null);
  };

  const formRooms = roomForm
    ? rooms.filter((room) => room.building_id === roomForm.buildingId)
    : [];
  const assetFormRooms = assetForm
    ? rooms.filter((room) => room.building_id === assetForm.buildingId)
    : [];

  return (
    <div className="locations-assets-page">
      <PageHeader
        eyebrow="FACILITY DIRECTORY"
        title="Locations & assets"
        description="A practical view of the buildings, rooms, and equipment in your workspace."
        actions={
          <span className="directory-tag">
            <Building2 size={14} />
            {buildings.length} buildings · {rooms.length} rooms ·{" "}
            {assets.length} assets
          </span>
        }
      />
      <div className="directory-toolbar">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search locations and assets…"
        />
        <select
          className="select"
          value={assetStatus}
          onChange={(e) => setAssetStatus(e.target.value)}
          aria-label="Filter asset status"
        >
          <option>All assets</option>
          {assetStatuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>
      <section className="location-section">
        <div className="section-title">
          <div>
            <h2>Buildings</h2>
            <p>{buildingRows.length} locations in this directory</p>
          </div>
          {!readOnly && (
            <Button size="sm" icon={Plus} onClick={openNewBuilding}>
              Add building
            </Button>
          )}
        </div>
        {buildingRows.length ? (
          <div className="building-grid">
            {buildingRows.map((building, index) => (
              <article
                className="building-card"
                key={building.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelected(building)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") setSelected(building);
                }}
              >
                <div className="building-top">
                  <span className={`building-icon building-${["blue", "teal", "violet", "amber"][index % 4]}`}>
                    <Building2 size={18} />
                  </span>
                  <span className="building-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3>{building.name}</h3>
                <p>
                  <MapPin size={12} />
                  {building.address || building.code || "Address not set"}
                </p>
                <div className="building-stats">
                  <span>
                    <b>{building.floorCount}</b> floors
                  </span>
                  <span>
                    <b>{building.roomCount}</b> rooms
                  </span>
                  <span>
                    <b>{building.assetCount}</b> assets
                  </span>
                </div>
                <div className="building-card-foot">
                  <span>{building.openRequests} open maintenance requests</span>
                  {!readOnly && (
                    <Edit3
                      size={14}
                      className="building-edit"
                      aria-label={`Edit ${building.name}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        openEditBuilding(building);
                      }}
                    />
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title={dataLoading ? "Loading buildings…" : "No buildings yet"}
            description={
              dataLoading
                ? "Building records are being loaded."
                : "Add a building to start routing maintenance requests."
            }
          />
        )}
      </section>
      <section className="card assets-section">
        <div className="section-title">
          <div>
            <h2>
              <Package size={16} /> Equipment & assets
            </h2>
            <p>Tracked equipment and the requests linked to them.</p>
          </div>
          <div className="assets-section-actions">
            <span className="asset-count">{assetRows.length} assets</span>
            {!readOnly && (
              <Button size="sm" icon={Plus} onClick={openNewAsset}>
                Add asset
              </Button>
            )}
          </div>
        </div>
        {assetRows.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Requests</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {assetRows.map((asset) => (
                  <tr
                    key={asset.id}
                    className="clickable-row"
                    onClick={() => setSelected(asset)}
                  >
                    <td>
                      <span className="asset-name">{asset.name}</span>
                      <small>{asset.asset_code || asset.id}</small>
                    </td>
                    <td>{asset.category}</td>
                    <td>
                      {asset.building || "—"} · {asset.room || "—"}
                    </td>
                    <td>{asset.requests}</td>
                    <td>
                      <StatusBadge
                        status={asset.statusLabel}
                        tone={
                          asset.statusLabel === "Operational"
                            ? "success"
                            : asset.statusLabel === "Under maintenance"
                              ? "info"
                              : "warning"
                        }
                      />
                    </td>
                    <td>
                      <ArrowRight size={14} className="asset-chevron" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title={dataLoading ? "Loading assets…" : "No assets yet"}
            description={
              dataLoading
                ? "Asset records are being loaded."
                : "Add equipment to connect requests with the right asset."
            }
          />
        )}
      </section>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.kind === "building" ? "Location details" : "Asset details"}
        size="lg"
      >
        {selected?.kind === "building" && (
          <div className="location-modal-content">
            <div className="location-modal-icon">
              <Building2 size={19} />
            </div>
            <h3>{selected.name}</h3>
            <p>
              {selected.address || "Address not set"}
              {selected.code ? ` · ${selected.code}` : ""}
            </p>
            <div className="location-modal-stats">
              <span>
                <b>{selected.floorCount}</b> floors
              </span>
              <span>
                <b>{selected.roomCount}</b> rooms
              </span>
              <span>
                <b>{selected.assetCount}</b> tracked assets
              </span>
            </div>
            {!readOnly && (
              <div className="detail-actions">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Edit3}
                  onClick={() => openEditBuilding(selected)}
                >
                  Edit building
                </Button>
                <Button
                  size="sm"
                  icon={Plus}
                  onClick={() => openNewRoom(selected.id)}
                >
                  Add room
                </Button>
              </div>
            )}
            <div className="divider" />
            <h4>Rooms</h4>
            {selected.rooms.length ? (
              selected.rooms.map((room) => (
                <div className="history-row" key={room.id}>
                  <span>
                    <MapPin size={12} />
                  </span>
                  <div>
                    <b>{room.name}</b>
                    <small>
                      {room.floor ? `Floor ${room.floor}` : "Floor not set"}
                    </small>
                  </div>
                  <button
                    className="icon-button"
                    aria-label={`Edit ${room.name}`}
                    onClick={() => openEditRoom(room)}
                    hidden={readOnly}
                  >
                    <Edit3 size={14} />
                  </button>
                </div>
              ))
            ) : (
              <p className="muted small">No rooms added for this building.</p>
            )}
            <div className="divider" />
            <h4>Recent maintenance history</h4>
            {history.length ? (
              history.slice(0, 5).map((request) => (
                <div className="history-row" key={request.rawId || request.id}>
                  <span>
                    <Wrench size={12} />
                  </span>
                  <div>
                    <b>{request.title}</b>
                    <small>
                      {formatDate(request.submitted, {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      · {request.room || "No room"}
                    </small>
                  </div>
                  <StatusBadge status={request.status} />
                </div>
              ))
            ) : (
              <p className="muted small">
                No recent requests for this location.
              </p>
            )}
          </div>
        )}
        {selected?.kind === "asset" && (
          <div className="location-modal-content">
            <div className="location-modal-icon">
              <Package size={19} />
            </div>
            <h3>{selected.name}</h3>
            <p>
              {selected.asset_code || selected.id} · {selected.category}
            </p>
            <div className="asset-detail-list">
              <div>
                <span>Building / room</span>
                <b>
                  {selected.building || "—"} · {selected.room || "—"}
                </b>
              </div>
              <div>
                <span>Related requests</span>
                <b>{selected.requests}</b>
              </div>
              <div>
                <span>Current condition</span>
                <StatusBadge
                  status={selected.statusLabel}
                  tone={
                    selected.statusLabel === "Operational"
                      ? "success"
                      : "warning"
                  }
                />
              </div>
            </div>
            {!readOnly && (
              <div className="detail-actions">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Edit3}
                  onClick={() => openEditAsset(selected)}
                >
                  Edit asset
                </Button>
              </div>
            )}
            <div className="divider" />
            <h4>Maintenance history</h4>
            {history.length ? (
              history.slice(0, 4).map((request) => (
                <div className="history-row" key={request.rawId || request.id}>
                  <span>
                    <Wrench size={12} />
                  </span>
                  <div>
                    <b>{request.title}</b>
                    <small>
                      {request.requestNumber || request.id} ·{" "}
                      {formatDate(request.submitted, {
                        month: "short",
                        day: "numeric",
                      })}
                    </small>
                  </div>
                  <StatusBadge status={request.status} />
                </div>
              ))
            ) : (
              <p className="muted small">
                No maintenance history for this asset yet.
              </p>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(buildingForm)}
        onClose={() => !busy && setBuildingForm(null)}
        title={buildingForm?.id ? "Edit building" : "Add building"}
      >
        {buildingForm && (
          <form className="manage-form" onSubmit={saveBuildingForm}>
            <label className="form-field">
              <span>Building name</span>
              <input
                className="input"
                value={buildingForm.name}
                onChange={(event) =>
                  setBuildingForm({ ...buildingForm, name: event.target.value })
                }
                required
              />
            </label>
            <label className="form-field">
              <span>Code</span>
              <input
                className="input"
                value={buildingForm.code}
                onChange={(event) =>
                  setBuildingForm({ ...buildingForm, code: event.target.value })
                }
                placeholder="Optional"
              />
            </label>
            <label className="form-field">
              <span>Address</span>
              <input
                className="input"
                value={buildingForm.address}
                onChange={(event) =>
                  setBuildingForm({
                    ...buildingForm,
                    address: event.target.value,
                  })
                }
                placeholder="Optional"
              />
            </label>
            <div className="manage-form-actions">
              <Button
                variant="secondary"
                onClick={() => setBuildingForm(null)}
                disabled={busy}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save building"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(roomForm)}
        onClose={() => !busy && setRoomForm(null)}
        title={roomForm?.id ? "Edit room" : "Add room"}
      >
        {roomForm && (
          <form className="manage-form" onSubmit={saveRoomForm}>
            <label className="form-field">
              <span>Building</span>
              <select
                className="select"
                value={roomForm.buildingId}
                onChange={(event) =>
                  setRoomForm({ ...roomForm, buildingId: event.target.value })
                }
                required
              >
                <option value="">Choose a building</option>
                {buildings.map((building) => (
                  <option key={building.id} value={building.id}>
                    {building.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Room name</span>
              <input
                className="input"
                value={roomForm.name}
                onChange={(event) =>
                  setRoomForm({ ...roomForm, name: event.target.value })
                }
                required
              />
            </label>
            <label className="form-field">
              <span>Floor</span>
              <input
                className="input"
                value={roomForm.floor}
                onChange={(event) =>
                  setRoomForm({ ...roomForm, floor: event.target.value })
                }
                placeholder="Optional"
              />
            </label>
            {formRooms.length > 0 && (
              <p className="muted small">
                This building currently has {formRooms.length} rooms.
              </p>
            )}
            <div className="manage-form-actions">
              <Button
                variant="secondary"
                onClick={() => setRoomForm(null)}
                disabled={busy}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save room"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(assetForm)}
        onClose={() => !busy && setAssetForm(null)}
        title={assetForm?.id ? "Edit asset" : "Add asset"}
      >
        {assetForm && (
          <form className="manage-form" onSubmit={saveAssetForm}>
            <label className="form-field">
              <span>Asset name</span>
              <input
                className="input"
                value={assetForm.name}
                onChange={(event) =>
                  setAssetForm({ ...assetForm, name: event.target.value })
                }
                required
              />
            </label>
            <label className="form-field">
              <span>Asset code</span>
              <input
                className="input"
                value={assetForm.assetCode}
                onChange={(event) =>
                  setAssetForm({ ...assetForm, assetCode: event.target.value })
                }
                placeholder="Optional"
              />
            </label>
            <label className="form-field">
              <span>Building</span>
              <select
                className="select"
                value={assetForm.buildingId}
                onChange={(event) =>
                  setAssetForm({
                    ...assetForm,
                    buildingId: event.target.value,
                    roomId: "",
                  })
                }
              >
                <option value="">No building</option>
                {buildings.map((building) => (
                  <option key={building.id} value={building.id}>
                    {building.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Room</span>
              <select
                className="select"
                value={assetForm.roomId}
                onChange={(event) =>
                  setAssetForm({ ...assetForm, roomId: event.target.value })
                }
                disabled={!assetForm.buildingId}
              >
                <option value="">No room</option>
                {assetFormRooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Category</span>
              <select
                className="select"
                value={assetForm.category}
                onChange={(event) =>
                  setAssetForm({ ...assetForm, category: event.target.value })
                }
              >
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Status</span>
              <select
                className="select"
                value={assetForm.status}
                onChange={(event) =>
                  setAssetForm({ ...assetForm, status: event.target.value })
                }
              >
                {assetStatuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            <div className="manage-form-actions">
              <Button
                variant="secondary"
                onClick={() => setAssetForm(null)}
                disabled={busy}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save asset"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
