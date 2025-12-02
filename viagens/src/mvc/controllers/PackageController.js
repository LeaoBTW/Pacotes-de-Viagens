import PackageModel from '../models/PackageModel';

async function listPackages() {
  return await PackageModel.getAll();
}

async function getPackage(id) {
  return await PackageModel.getById(id);
}

async function createPackage(payload) {
  return await PackageModel.create(payload);
}

async function updatePackage(id, payload) {
  return await PackageModel.update(id, payload);
}

async function deletePackage(id) {
  return await PackageModel.remove(id);
}

async function purchasePackage(purchaseDetails) {
    return await PackageModel.purchase(purchaseDetails);
}

async function getHistory() {
    return await PackageModel.getHistory();
}

async function cancelPurchase(id) {
    return await PackageModel.cancelPurchase(id);
}

export default {
  listPackages,
  getPackage,
  createPackage,
  updatePackage,
  deletePackage,
  purchasePackage,
  getHistory,
  cancelPurchase,
};
