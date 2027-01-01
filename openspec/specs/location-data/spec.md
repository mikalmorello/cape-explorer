# location-data Specification

## Purpose
Defines the shape of the app's location and activity data — the single
source of truth the map and list views render from.
## Requirements
### Requirement: Locations and activities are defined in a static JSON data source
The app SHALL load its location and activity data from a JSON file in
the repo (`src/data/locations.json`). Each location SHALL have `id`,
`name`, `type`, `lat`, `lng`, and MAY have `area`, `address`, `closed`,
`dogFriendly`, `coordsVerified`, `website`, `notes`, and an
`activities` array. Each activity SHALL have `title` and MAY have
`category` and `notes`.

#### Scenario: Location without activities
- **WHEN** a location has an empty or missing `activities` array
- **THEN** it is still valid and appears on the map as a pin

#### Scenario: Location with multiple activities
- **WHEN** a location has more than one activity
- **THEN** all of its activities are associated with that single
  location (one pin, many activities)

### Requirement: Data can be viewed as a list
The app SHALL provide a list view, toggleable with the map view, that
groups locations under region headings (Upper Cape, Mid Cape, Lower
Cape, Outer Cape, Nantucket, Martha's Vineyard, in that geographic
order; an "Other" group for any town not yet mapped to a region), and
within each group shows every location with its area, website, notes,
activities (title and category), and cover thumbnail when available.

#### Scenario: Switching to list view
- **WHEN** the user switches the view toggle to "List"
- **THEN** locations are shown grouped under region headings instead
  of the map

#### Scenario: Switching back to map
- **WHEN** the user switches the toggle back to "Map"
- **THEN** the map with all pins is shown again

#### Scenario: Location with a cover photo
- **WHEN** a location has a harvested cover photo
- **THEN** its list card shows a thumbnail of that cover

#### Scenario: Location without a cover photo
- **WHEN** a location has no cover photo
- **THEN** its list card renders without a thumbnail, unchanged
  otherwise

#### Scenario: Town not yet mapped to a region
- **WHEN** a location's `area` isn't in the town-to-region lookup
- **THEN** it appears under an "Other" group rather than being dropped
  or causing an error

### Requirement: Locations have a primary type
Each location SHALL have a `type` field (a lowercase string, e.g.
`beach`, `food`, `brewery`, `hike`, `entertainment`, `shopping`,
`attraction`, `park`, `fishing`, `winery`, `watersports`) identifying
its primary category, for use in future map icon styling and
filtering.

#### Scenario: Every location has a type
- **WHEN** the location data is loaded
- **THEN** every location entry has a non-empty `type` value

### Requirement: Locations may record dog-friendliness
A location MAY have a `dogFriendly` boolean field. It SHALL be omitted
rather than guessed when the policy is not confidently known, and any
seasonal or conditional rules SHALL be captured in the location's
`notes`.

#### Scenario: Verified dog-friendly location
- **WHEN** a location's dog policy has been confirmed via research
- **THEN** `dogFriendly` is set to `true` or `false` and any
  conditions (leash rules, seasonal restrictions) appear in `notes`

#### Scenario: Unverified dog policy
- **WHEN** a location's dog policy has not been verified
- **THEN** the `dogFriendly` field is omitted entirely rather than set
  to a guessed value

### Requirement: Locations may link a Google Photos shared album
A location MAY have a `photoAlbum` field containing a **public**
Google Photos shared-album link (`https://photos.app.goo.gl/...` or
its resolved `https://photos.google.com/share/...?key=...` form) —
i.e. a link with "anyone with the link" sharing turned on. Google
Photos has no mechanism for a link restricted to specific invited
people only, so `photoAlbum` SHALL NOT be set to a personal-library
URL (`https://photos.google.com/album/...` or `/photo/...` copied from
the address bar) in an attempt to gate access — that URL format only
resolves for the signed-in owner and 404s for everyone else regardless
of invitation status. The app SHALL treat locations without the field
as simply having no "view full album" link.

#### Scenario: Location with a public album link
- **WHEN** a location has a `photoAlbum` URL
- **THEN** its cover is harvested at deploy time and a "view full
  album" link is shown, reachable by anyone holding that link

#### Scenario: Location without a linked album
- **WHEN** a location has no `photoAlbum` field
- **THEN** it remains fully valid and appears everywhere else in the
  app as before, with no "view full album" link shown

### Requirement: Locations may record a full street address
A location MAY have an `address` field containing its full street
address as free text. The app SHALL treat `address` as informational
only — filtering and region-grouping continue to use `area`, not
`address`.

#### Scenario: Location with an address
- **WHEN** a location has an `address` field
- **THEN** it is shown alongside the location's other details (website,
  notes) in the map popup and list card

#### Scenario: Location without an address
- **WHEN** a location has no `address` field
- **THEN** it remains fully valid and simply shows no address line

### Requirement: Locations can be filtered down to a single town
The app SHALL provide a town filter, its options derived from the
distinct `area` values present in the location data (sorted
alphabetically) plus an "All towns" default, shared by the Map and
List views so both reflect the same active filter.

#### Scenario: Filtering to one town
- **WHEN** the user selects a specific town from the filter
- **THEN** only locations whose `area` matches that town are shown, in
  both the Map and List views

#### Scenario: Resetting to all towns
- **WHEN** the user selects "All towns"
- **THEN** every location is shown again, and the List view resumes
  its normal region grouping

#### Scenario: Single town selected in List view
- **WHEN** a specific town is selected and the user is on the List view
- **THEN** the matching cards are shown without a region heading, since
  they all share one town

### Requirement: Locations may be marked closed
A location MAY have a `closed` boolean field. When `true`, the app
SHALL still show the location on the Map and in the List (preserving
its activity history) but SHALL visibly mark it as closed rather than
presenting it as currently operating.

#### Scenario: Closed location still appears
- **WHEN** a location has `closed: true`
- **THEN** it still appears as a pin on the Map and a card in the List,
  with a visible "Closed" indicator

#### Scenario: Location without the field
- **WHEN** a location has no `closed` field
- **THEN** it is treated as open, unchanged from current behavior
