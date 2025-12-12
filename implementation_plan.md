# Service Selection & Checkout Flow Redesign Plan

## User Review Required
> [!IMPORTANT]
> This redesign introduces new UI fields (Time Slot, Frequency, Room Count) that do not exist as separate columns in the database. To preserve backend logic, these values will be formatted and stored within the existing `tasks` (description) field of the booking.

> [!NOTE]
> The "Cleaning Subcategories" will be populated from the Provider's existing service list. If a provider only has one service content, only one tile will appear.

## Goal Description
Redesign the booking experience to match the provided "Dinmojur" reference UI. The goal is to create a premium, step-by-step service selection flow that activates after a provider is selected, increasing conversion through a clearer, more engaging interface.

## Proposed Changes

### 1. New Component Architecture
We will decompose the monolithic `BookingForm.tsx` into smaller, interactive components managed by a central `BookingFlow` container.

#### [NEW] `components/bookings/flow/BookingFlow.tsx`
*   **Purpose**: The main container replacing the old form. It manages the `step` state (Selection -> Parameters -> Checkout) and the `cart` state.
*   **Features**:
    *   manages `cart` state (selected services, total price).
    *   Handles transitions between steps.
    *   Calculates totals based on room count/hours.

#### [NEW] `components/bookings/flow/ServiceTileGrid.tsx`
*   **Purpose**: Displays the provider's services as clickable, illustrated cards (Tiles) instead of a dropdown.
*   **UI**: Grid layout with icons/images, price pills, and "Add" buttons.

#### [NEW] `components/bookings/flow/ServiceParameters.tsx`
*   **Purpose**: Collects detailed inputs after a service is selected.
*   **Inputs**:
    *   **Frequency**: (One-time, Weekly, Monthly) - Toggle buttons.
    *   **Date Picker**: Custom horizontal date scrolling or calendar view.
    *   **Time Slot**: Pills for time selection (Morning/Afternoon/Evening slots).
    *   **Room Count**: Counter inputs (- 1 +) for bedrooms, bathrooms (mapped to `hours` calculation logic).

#### [NEW] `components/bookings/flow/CartSummary.tsx`
*   **Purpose**: A persistent side-panel (desktop) or bottom-bar (mobile) showing selected items and estimated total.
*   **Behavior**: Updates in real-time as users adjust room counts or params.

#### [NEW] `components/bookings/flow/CheckoutModal.tsx`
*   **Purpose**: The final "Checkout" floating modal.
*   **Fields**: Name, Phone, Address (integrated Location Selector).
*   **Action**: Calls the existing `onSubmit` logic to create the booking.

### 2. Integration Strategy
*   **File**: `app/provider/[id]/page.tsx`
*   **Change**: Replace the current direct usage of `<BookingForm />` with the new `<BookingFlow />`.
*   **Data Passing**: Pass the `provider` and `services` data into `BookingFlow`.

### 3. State Management & Logic Mapping
We will map new UI fields to the existing backend payload:

| New UI Field | Mapping Logic | Backend Field |
| :--- | :--- | :--- |
| **Room Count** | `count * base_hours` | `hours` (integer) |
| **Frequency** | Appended text | `tasks` (string) |
| **Time Slot** | Appended text | `tasks` (string) |
| **Subcategory** | Selected Service ID | `serviceId` |

### 4. Visual Design System
*   **Theme**: Dark Teal (`#003B30`) for primary actions/headers, White backgrounds, Subtle shadows.
*   **Typography**: Clean sans-serif (Inter), consistent with current app.
*   **Responsiveness**:
    *   **Mobile**: Bottom sheet for Cart/Checkout.
    *   **Desktop**: Two-column layout (Selection Left, Cart Right).

## Verification Plan

### Automated Tests
*   Verify that `hours` are correctly calculated from UI inputs.
*   Ensure submitting the Checkout Modal sends a POST request with the correct `providerId` and `serviceId`.

### Manual Verification
1.  Open a Provider Page.
2.  Select a service tile (e.g., "Kitchen Cleaning").
3.  Adjust room count (verify price/hours update).
4.  Select a date and time slot.
5.  Click "Proceed to Checkout".
6.  Fill in the modal form.
7.  Submit and verify the booking appears in the Dashboard with the correct details in the "Description" field.
