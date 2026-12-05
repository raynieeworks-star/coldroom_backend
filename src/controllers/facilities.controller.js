import Facility from "../models/Facility.js";

// Create a facility
export const createFacility = async (req, res, next) => {
  try {
    const facility = await Facility.create({
      ...req.body,
      operator: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Facility created successfully.",
      data: facility,
    });
  } catch (error) {
    next(error);
  }
};

// Get all facilities
export const getAllFacilities = async (req, res, next) => {
  try {
    const facilities = await Facility.find();

    res.status(200).json({
      success: true,
      count: facilities.length,
      data: facilities,
    });
  } catch (error) {
    next(error);
  }
};

// Get one facility by ID
export const getFacilityById = async (req, res, next) => {
  try {
    const facility = await Facility.findById(req.params.id);

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: "Facility not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: facility,
    });
  } catch (error) {
    next(error);
  }
};

// Update a facility
export const updateFacility = async (req, res, next) => {
  try {
    const facility = await Facility.findOneAndUpdate(
      {
        _id: req.params.id,
        operator: req.user.id,
      },
      {
        $set: req.body,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: "Facility not found or you are not authorized to update it.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Facility updated successfully.",
      data: facility,
    });
  } catch (error) {
    next(error);
  }
};

// Delete a facility
export const deleteFacility = async (req, res, next) => {
  try {
    const facility = await Facility.findOneAndDelete({
      _id: req.params.id,
      operator: req.user.id,
    });

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: "Facility not found or you are not authorized to delete it.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Facility deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// Search facilities
export const searchFacilities = async (req, res, next) => {
  try {
    const { region, state, produce } = req.query;

    const filter = {};

    if (region) filter.region = region;
    if (state) filter.state = state;
    if (produce) filter.acceptedProduce = produce;

    const facilities = await Facility.find(filter);

    res.status(200).json({
      success: true,
      count: facilities.length,
      data: facilities,
    });
  } catch (error) {
    next(error);
  }
};

// Get facility availability
export const getFacilityAvailability = async (req, res, next) => {
  try {
    const facility = await Facility.findById(req.params.id)
      .select("name totalCapacity occupiedCapacity");

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: "Facility not found.",
      });
    }

    const availableCapacity =
      facility.totalCapacity - facility.occupiedCapacity;

    res.status(200).json({
      success: true,
      data: {
        totalCapacity: facility.totalCapacity,
        occupiedCapacity: facility.occupiedCapacity,
        availableCapacity,
      },
    });
  } catch (error) {
    next(error);
  }
};