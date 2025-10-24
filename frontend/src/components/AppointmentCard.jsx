import "./common.css"
import React from "react";
import API from "../utils/api";
import { toast } from "react-toastify";

const AppointmentCard = ({ appointment, refresh }) => {
  const { _id, patient, date, time, status } = appointment;

  const updateStatus = async (newStatus) => {
    try {
      await API.put(`/doctor/appointments/${_id}/${newStatus}`);
      toast.success(`Appointment ${newStatus} successfully`);
      refresh(); // Re-fetch list
    } catch (err) {
      console.log(err);
          if (!err.response?.data?.message?.toLowerCase().includes("token")){
            toast.error(err.response?.data?.message || "Error updating appointment status");
          } 
    }
  };

  return (
    <div
      className={`border rounded-xl p-4 shadow task-card ${
        status === "pending"
          ? "bg-yellow-100"
          : status === "confirmed"
          ? "confirmed"
          : status === "completed"
          ? "completed"
          : status === "rejected"
          ? "rejected"
          : "bg-white"
      }`}
    >
      <h3 className="text-lg font-semibold text-gray-800">
        Patient: {patient?.name}
      </h3>
      <p className="text-gray-600 font-semibold">
        Date: {date} | Time: {time}
      </p>
      <p className="text-gray-500  font-semibold">
        Status: <span className="capitalize">{status}</span>
      </p>
      <p className="text-gray-500 mb-3 font-semibold">
        Payment Status:{" "}
        <span className="capitalize">
          {appointment.paymentId === null || appointment.paymentId=== undefined || appointment.paymentId==="" ? (
            <span className='text-red-500'>Unpaid</span>
          ) : (
            <span className='text-green-500'>Paid</span>
          )}
        </span>
      </p>

      {status === "pending" && (
        <div className="space-x-2">
          <button
            onClick={() => updateStatus("confirmed")}
            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
          >
            Confirm
          </button>
          <button
            onClick={() => updateStatus("reject")}
            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
          >
            Reject
          </button>
        </div>
      )}

      {status === "confirmed" && (
        <div className="space-x-2">
          <button
            onClick={() => updateStatus("completed")}
            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
          >
            Mark as completed
          </button>
        </div>
      )}
    </div>
  );

};

export default AppointmentCard;
