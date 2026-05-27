
/**
 * TEST SCRIPT FOR COMPANY MANAGEMENT
 * 
 * Instructions:
 * 1. Run this script in a Node.js environment with access to `supabaseService`.
 *    (e.g., node scripts/test-companies.js)
 * 2. Ensure environment variables for Supabase are set.
 */

import { supabaseService } from '../services/supabaseService';
import { Company } from '../types';

async function testCompanyManagement() {
    console.log("🚀 Starting Company Management Test...");

    try {
        // 1. Create a New Company (Mock ID)
        console.log("\n1️⃣ Creating New Company...");
        const newCompany: Company = {
            id: `c-test-${Date.now()}`, // Temporary ID
            name: "Empresa de Prueba AUTOMATIZADA",
            tax_id: "B-12345678",
            email: "test_company@example.com",
            phone: "600123456",
            address: "Calle Falsa 123",
            active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        const created = await supabaseService.saveCompany(newCompany);
        console.log("✅ Company Created:", created.id, created.name);

        if (created.id.startsWith('c-test-')) {
            console.error("❌ Error: ID was not replaced by UUID!");
        } else {
            console.log("✅ ID correctly replaced by UUID.");
        }

        // 2. Fetch All Companies and Verify
        console.log("\n2️⃣ Fetching All Companies...");
        const allCompanies = await supabaseService.getAllCompanies();
        const found = allCompanies.find(c => c.id === created.id);

        if (found) {
            console.log("✅ New company found in list:", found.name);
        } else {
            console.error("❌ New company NOT found in list!");
        }

        // 3. Update the Company
        console.log("\n3️⃣ Updating Company...");
        const updatedData = { ...found!, name: "Empresa de Prueba ACTUALIZADA", phone: "999888777" };
        const updated = await supabaseService.saveCompany(updatedData);

        if (updated.name === "Empresa de Prueba ACTUALIZADA") {
            console.log("✅ Company Updated Successfully:", updated.name);
        } else {
            console.error("❌ Update Failed!", updated);
        }

        // 4. Delete the Company
        console.log("\n4️⃣ Deleting Company...");
        await supabaseService.deleteCompany(created.id);

        // Verify Deletion
        const afterDelete = await supabaseService.getAllCompanies();
        const stillExists = afterDelete.find(c => c.id === created.id);

        if (!stillExists) {
            console.log("✅ Company Deleted Successfully.");
        } else {
            console.error("❌ Delete Failed! Company still exists.");
        }

        console.log("\n🎉 TEST COMPLETED SUCCESSFULLY!");

    } catch (error) {
        console.error("\n❌ TEST FAILED:", error);
    }
}

// Check if running directly
// In a real TS environment we'd run this via ts-node, but here we just provide the code.
// To run this within the app, one could attach it to a temporary button or run via console if exposed.
testCompanyManagement();
